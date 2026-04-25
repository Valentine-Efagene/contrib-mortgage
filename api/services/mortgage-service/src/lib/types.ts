export interface ApiResponse<T> {
    message: string | null
    status: number
    body: T
    error?: string
    ok?: boolean
}

export type RoleName =
    | "user"
    | "admin"
    | "sales"
    | "support"
    | "finance"
    | "legal"
    | "project_manager"
    | "mortgage_operator"

export interface Role {
    id: number,
    role: RoleName,
    user_id?: number,
    admin_invite_id?: number,
    created_at: string,
    updated_at: string
    deleted_at: string | null
}

export type IEmploymentStatus = 'employed' | 'self_employed'

export interface User {
    id: number,
    first_name: string | null,
    last_name: string | null,
    phone: string | null,
    email: string | null,
    is_email_verified: boolean | null,
    date_of_birth: string | null,
    bvn: string | null,
    government_id_type: string | null,
    government_id: string | null,
    is_government_id_verified: boolean,
    occupation: string | null,
    place_of_work: string | null,
    salary_range: string | null,
    country: string | null,
    city: string | null,
    address: string | null,
    avatar: string | null,
    is_onboarding_complete: boolean | null,
    is_suspended: boolean | null,
    is_flagged: boolean | null,
    suspend_reason: string | null,
    suspended_at: string | null,
    created_at: string | null,
    updated_at: string | null,
    deleted_at: string | null,
    roles: Role[],
}

export type PropertyStatus = 'pending' | 'available' | 'sold_out' | 'allocated';

export type PropertyType = "flats"
    | "apartments"
    | "detached_duplex"
    | "semi-detached_bungalow"
    | "terrace_duplex"
    | "detached_bungalow"
    | "semi_detached_bungalow"
    | "terrace_duplex"
    | "fully_detached_duplex"

export type PropertyCompletionStatus = 'under_construction' | 'move_in_ready'

export type UnitStatus = 'sold' | 'available' | 'allocated'

export interface VariantAmenityPivot {
    id: number;
    property_id: number;
    variant_id: number;
    amenity_id: number;
    created_at: string; // ISO date
    updated_at: string; // ISO date
    deleted_at: string | null;
    amenity: VariantAmenity;
}

export interface VariantAmenity {
    "id": number,
    "name": string | null,
    "created_at": string | null,
    "updated_at": string | null,
    "deleted_at": string | null
}

export interface Variant {
    id: number,
    name: string,
    // status: UnitStatus,
    price: number
    units_available: number
    units_allocated: number
    amenities: VariantAmenityPivot[]
    property_id: number,
    created_at: string,
    updated_at: string,
    deleted_at: string | null
}

export interface PropertyUpdateDto {
    property_id: number,
    title: string
    ready_for_purchase: boolean
    location: string | undefined
    state: string | undefined
    city: string | undefined
    property_type: PropertyType | undefined
    completion_status: PropertyCompletionStatus | undefined
    model_3d_image: string[] | null,
    floor_plan_image: string[] | null,
    aerial_image: string[] | null,
}

export interface PropertyDocument {
    name?: string,
    file?: string,
    size?: number,
}

export interface PropertyPlan {
    id: number
    property_id: number
    plan_id: number
    created_at: string
    updated_at: string
    deleted_at: string | null
}

export interface PropertyUser {
    id: number
    first_name: string
    last_name: string
    phone: string
    email: string
    date_of_birth: string
    government_id_type: string
    government_id: string
    is_government_id_verified: boolean
    occupation: string
    place_of_work: string
    salary_range: string
    country: string
    city: string
    address: string
    is_onboarding_complete: boolean
    created_at: string
    updated_at: string
    deleted_at: string | null
}

export interface Property {
    id: number
    user_id?: number
    poster_id?: number | null
    amenities: string | null,
    project_id?: number
    project_property_id?: number | null
    type: PropertyType
    no_of_units_available?: number
    ready_for_purchase?: boolean,
    multiple_buildings?: boolean
    buildings_count?: number
    developer?: string | null,
    is_vacant?: boolean
    time_to_be_vacant?: string | null
    approval_number?: string | null
    completion_status: PropertyCompletionStatus | undefined
    media: string | null
    three_d_walkthroughs: string | null
    floor_plans: string | null
    administrative_fee?: number | null
    //property_documents: string | null
    address?: string | null
    location?: string
    state?: string | null
    city?: string | null
    price: number | null
    finished_price?: number
    status: PropertyStatus
    bedrooms: number
    bathrooms: number
    units_allocated: number
    description?: string
    //amenities: string | null
    created_at: string
    updated_at: string
    deleted_at: string | null
    milestones?: Milestone[]
    plans?: PropertyPlan[]
    user?: PropertyUser

    variants: Variant[]
}


export interface PropertyAnalyticsOverview {
    total_units_listed: number,
    total_units_allocated: number,
    total_off_plan_units: number,
    total_completed_units: number
}

export type MilestoneStatus = 'pending' | 'in_progress' | 'done'

export interface Milestone {
    id: number,
    property_id: number | null,
    name: string,
    completion_date: string | null,
    last_updated_by_id: number,
    media: string | null,
    status: MilestoneStatus,
    created_at: string | null,
    updated_at: string | null,
    deleted_at: string | null
}

export type AvailabilityStatus = 'available' | 'provisionally_available' | 'sold_out'

export interface UserQueryParams extends QueryParams {
    plan_id?: number | null
    search?: string | null
    application_from_date?: string | null
    application_to_date?: string | null
    application_status?: string | null
    role?: RoleName | null
    only_admins?: string | null
    only_customers?: string | null
}

export interface QueryParams {
    page?: string | null
    limit?: string | null
    offset?: string | null
    search?: string | null
    date_from?: string | null
    date_to?: string | null
}

export interface ParentPaginatedResponse {
    offset: number
    limit: number
    total_count: number
    total_pages: number
}

export interface PaginatedUserResponseBody extends ParentPaginatedResponse {
    users: User[]
    overview: {
        admin_count: number
        user_count: number
        developer_count: 3
        employee_count: 3
    }
}