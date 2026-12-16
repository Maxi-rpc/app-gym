export type ImageKind = 'logo' | 'banner';

export interface Image {
    id: string;
    name: string;
    kind: ImageKind;
    url: string;
    created_at?: string;
    updated_at?: string;
}

export interface CreateImageInput {
    name: string;
    kind: ImageKind;
    file?: File;
}

export interface UpdateImageInput extends CreateImageInput {
    id: string;
}

export interface DeleteImageInput {
    id: string;
}
