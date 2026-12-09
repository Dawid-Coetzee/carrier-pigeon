import { CommunityCreateStage } from "../types";

export const MAX_NAME_LENGTH = 21;
export const MIN_NAME_LENGTH = 3;
export const MIN_SELECTED_BUTTONS = 1;
export const MAX_SELECTED_BUTTONS = 3;
export const TEXTAREA_ROWS = 8;
export const MIN_DESCRIPTION_LENGTH = 1;
export const COMMUNITY_MEDIA_TYPES = ["banner", "avatar"] as const;
export const COMMUNITY_CREATE_DIALOG_HEADER_TEXT = {
    [CommunityCreateStage.One]: {
        title: "Enlighten us concerning your community",
        description: "A name and description would greatly enlighten people as to the nature of your community."
    },
    [CommunityCreateStage.Two]: {
        title: "Adorn your community",
        description: "A touch of visual splendour shall draw new members’ notice and help shape the character of your community. You may amend it at any time."
    },
    [CommunityCreateStage.BannerStage]: {
        title: "Adorn your community",
        description: "The banner must be 1028px x 128px"
    },
    [CommunityCreateStage.AvatarStage]: {
        title: "Adorn your community",
        description: "The avatar must be 1:1"
    },
    [CommunityCreateStage.Three]: {
        title: "On the Nature and Purpose of Your Community",
        description: "Choose a Subject by Which Pigeons May Discover Your Community"
    },
    [CommunityCreateStage.Four]: {
        title: "Behold, the Community Is Born!",
        description: (
            <>
                <strong>Hark, you ought to be informed.</strong>
                <br />
                Pray, I have arranged certain settings to aid your beginnings, which you may view and amend at any hour through your moderator&apos;s tools.
            </>
        )
    },
}
export const COMMUNITY_IMAGE_ASPECTS = {
    banner: 1028/128,
    avatar: 1
}

export const buttons = [
    {
        name: "Anime & Cosplay",
        icon: "🎭",
    },
    {
        name: "Art",
        icon: "🎨",
    },
    {
        name: "Business & Finance",
        icon: "💰",
    },
    {
        name: "Collectibles & Other Hobbies",
        icon: "🧸",
    },
    {
        name: "Education & Career",
        icon: "🎓",
    },
    {
        name: "Fashion & Beauty",
        icon: "💄",
    },
    {
        name: "Food & Drinks",
        icon: "🍽️",
    },
    {
        name: "Games",
        icon: "🎮",
    },
    {
        name: "Health",
        icon: "🏥",
    },
    {
        name: "Home & Garden",
        icon: "🏡",
    },
    {
        name: "Humanities & Law",
        icon: "⚖️",
    },
    {
        name: "Identity & Relationships",
        icon: "🫂",
    },
    {
        name: "Internet Culture",
        icon: "🌐",
    },
    {
        name: "Movies & TV",
        icon: "🎬",
    },
    {
        name: "Music",
        icon: "🎵",
    },
    {
        name: "Nature & Outdoors",
        icon: "🌿",
    },
    {
        name: "News & Politics",
        icon: "📰",
    },
    {
        name: "Places & Travel",
        icon: "✈️",
    },
    {
        name: "Pop Culture",
        icon: "🌟",
    },
    {
        name: "Q&As & Stories",
        icon: "💬",
    },
    {
        name: "Reading & Writing",
        icon: "📚",
    },
    {
        name: "Sciences",
        icon: "🔬",
    },
    {
        name: "Spooky",
        icon: "👻",
    },
    {
        name: "Sports",
        icon: "🏆",
    },
    {
        name: "Technology",
        icon: "💻",
    },
    {
        name: "Vehicles",
        icon: "🚗",
    },
    {
        name: "Wellness",
        icon: "🧘",
    },
];