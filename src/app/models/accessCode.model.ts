import { AccessCodeRole } from "../shared/enum/access-code-role.enum";

export interface AccessCodeResponseDTO {
    id: string;
    code: string;
    role: AccessCodeRole;
    active: boolean;
    createdAt: string;
    expiresAt: string | null
}

export interface CreateCodeDTO {
    role: AccessCodeRole;
    expiresAt: string | null
}

