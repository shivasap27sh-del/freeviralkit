import { permanentRedirect } from 'next/navigation';

// Legacy pagination URLs permanently redirect to the full categorized /blog library
export async function generateStaticParams() {
  return [];
}

export default function BlogPaginationRedirectPage() {
  permanentRedirect('/blog');
}
