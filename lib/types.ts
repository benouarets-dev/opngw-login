export interface Branding {
  title?: string
  primary?: string
  primary_dark?: string
  background?: string
  background_dark?: string
  radius?: number
  layout?: "center" | "left" | "right"
  theme?: "system" | "light" | "dark"
  texts?: Record<string, { heading?: string; text?: string }>
  links?: {
    imprint?: string
    privacy?: string
    terms?: string
    support?: string
  }
}

/** What a page shows. */
export interface Context {
  realm: string
  passwords: boolean
  sign_up: boolean
  /** Whether a forgotten password can be reset by mail. */
  mail: boolean
  branding: Branding
  assets: Partial<
    Record<"logo" | "logo_dark" | "background" | "favicon", string>
  >
  client: string | null
  home_url: string | null
  login_hint: string | null
  user: string | null
  providers: { id: string; name: string; sign_up: boolean }[]
  /** Whether organizations of the directory sign in by SSO (enterprise SSO). */
  sso?: boolean
}

export interface Invitation {
  email: string
  client: string | null
  /** Organization the person becomes a member of. */
  organization: string | null
  /** Whether there is an account already. */
  exists: boolean
  /** Whether it is signed in here. */
  signed_in: boolean
  context: Context
}

export interface Reset {
  email: string
  passkey: boolean
  context: Context
}

export interface Ceremony {
  ceremony_id: string
  options: unknown
}

export interface PasswordSignInState {
  step: "email" | "password"
  email: string
  error?: string
  /** Address of the organization's provider (enterprise SSO with fallback). */
  sso?: string
}

export interface Me {
  user: {
    id: string
    email: string
    email_verified: boolean
    display_name: string
    has_password: boolean
    passkeys: number
    totp: boolean
  }
  passwords: boolean
  mail: boolean
  passkeys: {
    id: string
    name: string
    created_at: string
    last_used_at: string | null
  }[]
  sessions: {
    id: string
    current: boolean
    method:
      | "passkey"
      | "password"
      | "password_totp"
      | "recovery"
      | "federated"
      | "federated_totp"
    created_at: string
    last_seen_at: string
  }[]
  recovery_codes: number
  recent: boolean
  mfa: "enroll" | "sign_in" | null
}

/** An organization of the signed-in person. */
export interface OwnOrganization {
  id: string
  name: string
  roles: string[]
  manages: boolean
}

/** An organization for those who manage it. */
export interface ManagedOrganization {
  id: string
  name: string
  /** Id of the signed-in person. */
  me: string
  members: {
    user_id: string
    email: string
    display_name: string
    roles: string[]
    since: string
  }[]
  total: number
  page_size: number
  roles: {
    id: string
    name: string
    description: string
    manage_members: boolean
  }[]
  invitations: { email: string; roles: string[]; expires_at: string }[]
  mail: boolean
}

/** Result of a Server Action. */
export type FormState =
  | {
      error?: string
      ok?: boolean
      codes?: string[]
      redirect?: string
      sent?: boolean
      link?: string | null
      totp?: { secret: string; qr: string }
      /** A secret shown once (SSO setup: SCIM token). */
      secret?: { label: string; value: string }
    }
  | undefined

/** What an SSO setup link shows (enterprise SSO, opngw ADR-0109). */
export interface SsoSetup {
  organization: string
  connection: {
    name: string
    enabled: boolean
    enforcement: "fallback" | "sso_only"
    has_secret: boolean
    config:
      | { protocol: "saml"; entity_id: string; sso_url: string }
      | { protocol: "oidc"; issuer: string; client_id: string }
    last_test: {
      at: string
      ok: boolean
      subject: string | null
      email: string | null
      groups: string[] | null
      error: string | null
    } | null
  } | null
  service: {
    entity_id: string
    acs_url: string
    redirect_uri: string
    metadata: string
  }
  certificates: { subject: string; fingerprint: string; not_after: string }[]
  domains: {
    domain: string
    record_name: string
    record_value: string
    verified_at: string | null
  }[]
  scim_url: string | null
  scim_tokens: { id: string; name: string; expires_at: string }[]
}
