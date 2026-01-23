import { OwnerDashboard } from "@/components/dashboard/owner-view"
import { getUserRole } from "@/lib/api-auth"
import { redirect } from "next/navigation"

export default async function OwnerPage() {
    // Strict protection: Owner ONLY
    const role = await getUserRole()
    if (role !== 'owner') {
        redirect('/dashboard')
    }

    return <OwnerDashboard />
}
