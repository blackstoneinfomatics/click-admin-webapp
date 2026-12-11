
export type UserGender = "MALE" | "FEMALE" | "OTHER";

export interface UserRole {
    id: string;
    name: string;
}

export interface UserProfile {
    id: string;
    userCode: string;
    firstName: string;
    lastName: string;
    gender: UserGender | null;
    displayName: string;
    email: string;
    phoneNumber: string | null;
    dateOfBirth: string | null;
    avatarUrl: string | null;
    status: string;
    role: UserRole;
}

export interface ApiEnvelope<T> {
    success: boolean;
    message: string;
    data: T;
    timestamp?: string;
}

export interface UpdateUserProfileRequest {
    firstName?: string;
    lastName?: string;
    gender?: UserGender;
    phoneNumber?: string;
    dateOfBirth?: string;
}
