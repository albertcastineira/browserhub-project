import type { WebsiteIconChoice } from "../websiteIcons";

export interface Website {
    id: string;
    name: string;
    url: string;
    categoryId: string;
    icon?: WebsiteIconChoice;
}
