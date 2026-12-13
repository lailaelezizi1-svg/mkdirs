import { ClaimForm } from "@/components/claim/claim-form";
import { siteConfig } from "@/config/site";
import { currentUser } from "@/lib/auth";
import { constructMetadata } from "@/lib/metadata";
import { sanityFetch } from "@/sanity/lib/fetch";
import Link from "next/link";
import { notFound } from "next/navigation";

type ClaimItem = {
  _id: string;
  name: string;
  address?: string | null;
  claimed?: boolean | null;
};

const claimItemQuery = `*[_type == "item" && slug.current == $slug && forceHidden != true][0]{
  _id, name, address, claimed
}`;

export async function generateMetadata({
  params,
}: { params: { slug: string } }) {
  const item = await sanityFetch<ClaimItem | null>({
    query: claimItemQuery,
    params: { slug: params.slug },
  });
  return constructMetadata({
    title: item ? `Rivendica ${item.name}` : "Rivendica la scheda",
    description: "Sei il titolare? Rivendica gratis la scheda del tuo bar.",
    canonicalUrl: `${siteConfig.url}/claim/${params.slug}`,
    noIndex: true,
  });
}

export default async function ClaimPage({
  params,
}: { params: { slug: string } }) {
  const [item, user] = await Promise.all([
    sanityFetch<ClaimItem | null>({
      query: claimItemQuery,
      params: { slug: params.slug },
    }),
    currentUser(),
  ]);
  if (!item) return notFound();

  return (
    <div className="mx-auto w-full max-w-xl flex flex-col gap-8 py-8">
      <div className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold tracking-tight">
          Rivendica {item.name}
        </h1>
        {item.address && (
          <p className="text-muted-foreground">{item.address}, Monopoli</p>
        )}
      </div>

      {item.claimed ? (
        <p className="rounded-lg border bg-muted/50 p-6 text-sm">
          Questa scheda è già stata verificata dal titolare. Se pensi ci sia un
          errore scrivici a{" "}
          <a className="link-underline" href={`mailto:${siteConfig.mail}`}>
            {siteConfig.mail}
          </a>
          .
        </p>
      ) : (
        <>
          <ul className="text-sm space-y-2 text-muted-foreground list-disc pl-5">
            <li>La rivendicazione è gratuita.</li>
            <li>Verifichiamo con una telefonata al numero del locale.</li>
            <li>
              Dopo la verifica puoi aggiornare foto, orari e menu, e scegliere
              se metterti{" "}
              <Link href="/pricing" className="link-underline">
                in evidenza
              </Link>
              .
            </li>
          </ul>
          <ClaimForm
            itemId={item._id}
            defaultEmail={user?.email}
            defaultName={user?.name}
          />
        </>
      )}
    </div>
  );
}
