import { signInWithProvider } from "@/app/actions"
import { ActionForm } from "@/components/auth/action-form"
import { ProviderIcon } from "@/components/auth/provider-icon"
import { getT } from "@/lib/i18n/server"
import type { Context } from "@/lib/types"

/** One button per external identity provider ("Continue with GitHub"). */
export async function ProviderButtons({
  providers,
  request,
  invitation,
}: {
  providers: Context["providers"]
  request?: string
  invitation?: string
}) {
  if (providers.length === 0) return null
  const t = await getT()
  return (
    <div className="flex flex-col gap-2">
      {providers.map((provider) => (
        <ActionForm
          key={provider.id}
          action={signInWithProvider.bind(null, provider.id)}
          variant="outline"
          size="lg"
          submitClassName="w-full"
          className="gap-2"
          submit={
            <>
              <ProviderIcon name={provider.name} />
              <span className="min-w-0 truncate">
                {t("signIn.useProvider", { provider: provider.name })}
              </span>
            </>
          }
        >
          <input type="hidden" name="request" value={request ?? ""} />
          <input type="hidden" name="invitation" value={invitation ?? ""} />
        </ActionForm>
      ))}
    </div>
  )
}
