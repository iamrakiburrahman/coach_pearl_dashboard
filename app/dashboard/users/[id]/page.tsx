import UserDetailView from "@/components/users/UserDetailView";

interface PageProps {
  params: Promise<{ id: string }> | { id: string };
}

export default async function UserDetailPage({ params }: PageProps) {
  const { id } = await params;
  return <UserDetailView userId={id} />;
}

