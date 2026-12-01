import { lookup as dnsLookup } from "node:dns/promises";
import type { LookupAddress } from "node:dns";
import http from "node:http";
import https from "node:https";
import { isIP } from "node:net";
import axios from "axios";
import { load } from "cheerio";
import ipaddr from "ipaddr.js";

type AgentLookup = NonNullable<http.AgentOptions["lookup"]>;

const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);
const MAX_REDIRECTS = 5;
const MAX_RESPONSE_BYTES = 1_000_000;
const REQUEST_TIMEOUT_MS = 5_000;

function validateUrl(value: string): URL {
    let url: URL;

    try {
        url = new URL(value);
    } catch {
        throw new Error("The supplied URL is invalid");
    }

    if ( url.protocol !== "http:" && url.protocol !== "https:" ) {
        throw new Error("Only HTTP and HTTPS URLs are allowed");
    }

    if ( url.username || url.password ) {
        throw new Error("URLs containing credentials are not allowed");
    }

    if (url.port && url.port !== (url.protocol === "https:" ? "443" : "80")) {
        throw new Error("Only standard web ports are allowed");
    }

    return url;
}

function unbracketHostname(hostname: string):string {
    if (hostname.startsWith("[") && hostname.endsWith("]")) {
        return hostname.slice(1, -1);
    }

    return hostname;
}

async function resolvePublicAddresses(
    hostname: string,
): Promise<LookupAddress[]> {
    const host = unbracketHostname(hostname);
    const family = isIP(host);

    const addresses: LookupAddress[] = family
        ? [{ address: host, family }]
        : await dnsLookup(host, { all: true, verbatim: true })

    if ( addresses.length === 0 ) {
        throw new Error("The hostname did not resolve to an IP address");
    }

    for (const { address } of addresses) {
        let parsedAddress: ReturnType<typeof ipaddr.process>;

        try {
            parsedAddress = ipaddr.process(address);
        } catch {
            throw new Error("The hostname resolved to an invalid IP address");
        }

        if (parsedAddress.range() !== "unicast") {
            throw new Error(
                "The URL does not resolve exclusively to public IP addresses",
            );
        }
    }

    return addresses;
}

function normalizeHostname(hostname: string): string {
    return unbracketHostname(hostname).toLowerCase();
}

function createPinnedLookup(
    expectedHostname: string,
    addresses: LookupAddress[],
): AgentLookup {
    return (hostname, options, callback) => {
        if (
            normalizeHostname(hostname) !== normalizeHostname(expectedHostname)
        ) {
            const error: NodeJS.ErrnoException = Object.assign(
                new Error("Unexpected hostname requested by HTTP agent"),
                {code: "ENOTFOUND"}
            );

            callback(error, "", 0);
            return;
        }

        if (options.all) {
            callback(null, addresses);
            return;
        }

        const requestedFamily =
            options.family === "IPv4"
            ? 4
            : options.family === "IPv6"
                ? 6
                : options.family ?? 0;

        const selectedAddress = addresses.find(
            ({family: addressFamily}) =>
                requestedFamily === 0 || addressFamily === requestedFamily,
        );

        if (!selectedAddress) {
            const error: NodeJS.ErrnoException = Object.assign(
                new Error("No validated address matches the requested IP family"),
                { code: "ENOTFOUND" },
            );

            callback(error, "", 0);
            return;
        }
        callback(
            null, 
            selectedAddress.address, 
            selectedAddress.family,
        );
    };
}

async function fetchPublicHtml(
    startUrl: URL,
): Promise<{html: string, finalUrl: URL}> {
    let currentUrl = startUrl;

    for (let redirectCount = 0; ; redirectCount++) {
        const addresses = await resolvePublicAddresses(currentUrl.hostname);
        const lookup = createPinnedLookup(currentUrl.hostname, addresses);

        const httpAgent = new http.Agent({ lookup, keepAlive: false });
        const httpsAgent = new https.Agent({ lookup, keepAlive: false });

        let response;

        try {
            response = await axios.get<string>(currentUrl.href, {
                httpAgent,
                httpsAgent,
                maxRedirects: 0,
                timeout: REQUEST_TIMEOUT_MS,
                maxContentLength: MAX_RESPONSE_BYTES,
                responseType: "text",
                headers: { Accept: "text/html" },
                validateStatus: () => true,
                proxy: false,
            });
        } finally {
            httpAgent.destroy();
            httpsAgent.destroy();
        }

        if (REDIRECT_STATUSES.has(response.status)) {
            if(redirectCount >= MAX_REDIRECTS) {
                throw new Error("The website redirected too many times");
            }

            const location = response.headers.location;

            if ( typeof location !== "string" || location.length === 0 ) {
                throw new Error("The redirect did not include a destination");
            }

            currentUrl = validateUrl(new URL(location, currentUrl).href);
            continue;
        }

        if (response.status < 200 || response.status >= 300) {
            throw new Error(`The destination returned HTTP ${response.status}`);
        }

        const contentTypeHeader = response.headers["content-type"];

        if (typeof contentTypeHeader !== "string") {
            throw new Error("The destination did not return a valid Content-Type");
        }

        const mediaType = contentTypeHeader.split(";")[0].trim().toLowerCase();

        if (mediaType !== "text/html" && mediaType !== "application/xhtml+xml") {
            throw new Error("The destination did not return HTML");
        }

        return {
            html: response.data,
            finalUrl: currentUrl,
        };
    }
}

export async function GET(req: Request) {
    const requestUrl = new URL(req.url);
    const href = requestUrl.searchParams.get("url");

    if (!href) {
        return Response.json(
            { error: "Missing url parameter" },
            { status: 400 },
        );
    }

    let startUrl: URL;

    try {
        startUrl = validateUrl(href);
    } catch {
        return Response.json(
            { error: "Invalid or disallowed URL" },
            { status: 400 },
        );
    }

    try {
        const { html, finalUrl } = await fetchPublicHtml(startUrl);
        const $ = load(html);

        const title =
        $('meta[property="og:title"]').attr("content") ||
        $("title").first().text().trim() ||
        "";

        const description =
            $('meta[property="og:description"]').attr("content") ||
            $('meta[name="description"]').attr("content") ||
            "";

        const rawImage =
            $('meta[property="og:image"]').attr("content") ||
            $('meta[name="twitter:image"]').attr("content");

        let imageUrl = "";

        if (rawImage) {
            try {
                const candidateImageUrl = new URL(rawImage, finalUrl);

                if (
                    candidateImageUrl.protocol === "http:" ||
                    candidateImageUrl.protocol === "https:"
                ) {
                    imageUrl = candidateImageUrl.href;
                }
            } catch (error) {
                console.warn("Ignoring invalid link preview image URL", error);
            }
        }

        return Response.json({
            success: 1,
            meta: {
                title,
                description,
                image: { url: imageUrl },
            },
        });
    } catch (error) {
        console.error("Link preview request failed", error);

        return Response.json(
            { error: "Could not fetch a preview for that URL" },
            { status: 502 },
        );
    }
}