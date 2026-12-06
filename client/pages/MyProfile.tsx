import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import Layout from "@/components/Layout";
import { authenticatedFetch } from "@/lib/api";
import BadgeKeyFingerprint from "@/components/BadgeKeyFingerprint";

interface MemberProfile {
  id: string;
  generated_id: string;
  first_name: string;
  last_name: string;
  birth_date: string;
  age: number;
  gender: string;
  patrol_id: number;
  role_id: number;
  is_high_patrol: boolean;
  high_patrol_role_id: number | null;
  user_phone: string;
  additional_info: string;
  payment_completed: boolean;
  documents_completed: boolean;
  created_at: string;
  updated_at: string;
}

interface PatrolInfo {
  id: number;
  name: string;
}

interface RoleInfo {
  id: number;
  name: string;
}


export default function MyProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<MemberProfile | null>(null);
  const [patrol, setPatrol] = useState<PatrolInfo | null>(null);
  const [role, setRole] = useState<RoleInfo | null>(null);
  const [highPatrolRole, setHighPatrolRole] = useState<RoleInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<"personal" | "documents">("personal");

  useEffect(() => {
    let cancelled = false;


    const fetchProfile = async () => {
      const generatedId = user?.generated_id;
      if (!user?.id && !generatedId) {
        setError("Utilisateur non authentifié");
        setLoading(false);
        return;
      }


      try {
        const response = await authenticatedFetch(`/api/auth/profile?generated_id=${encodeURIComponent(generatedId!)}`);
        const data = await response.json().catch(() => null);

        if (!response.ok || !data) {
          console.error("Erreur profil:", data?.error);
          setError("Impossible de charger les données");
          return;
        }

        const patrolName: string | null = data.patrol_name ?? null;
        const roleName: string | null = data.role_name ?? null;
        if (patrolName) setPatrol({ id: data.patrol_id, name: patrolName } as PatrolInfo);
        if (roleName) setRole({ id: data.role_id, name: roleName } as RoleInfo);
        const highPatrolRoleName: string | null = data.high_patrol_role_name ?? null;
        if (highPatrolRoleName) setHighPatrolRole({ id: data.high_patrol_role_id, name: highPatrolRoleName } as RoleInfo);

        if (cancelled) return;
        setProfile(data as MemberProfile);
      } catch (err) {
        console.error("Erreur:", err);
        setError("Erreur lors du chargement");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    setLoading(true);
    void fetchProfile();

    return () => {
      cancelled = true;
    };
  }, [user]);

  if (loading) {
    return (
      <Layout currentPage="account">
        <div className="flex justify-center items-center min-h-96">
          <div className="inline-block animate-spin">
            <div className="w-8 h-8 border-4 border-purple-300 border-t-purple-600 rounded-full"></div>
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !profile) {
    return (
      <Layout currentPage="account">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
          <p className="text-red-600 font-bold">{error || "Erreur lors du chargement"}</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout currentPage="account">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-l from-red-600 to-purple-600 bg-clip-text text-transparent mb-2">
          حسابي
        </h1>
        <p className="text-gray-600">
          معرّفك: <span className="font-bold text-purple-600">{profile.generated_id}</span>
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        {[
          { id: "personal", label: "المعلومات الشخصية" },
          { id: "documents", label: "المستندات" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`px-4 py-3 font-bold border-b-4 transition-all ${
              activeTab === tab.id
                ? "border-purple-600 text-purple-600"
                : "border-transparent text-gray-600 hover:text-gray-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Personal Info Tab */}
      {activeTab === "personal" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Carte: Infos Basiques */}
          <div className="bg-white rounded-lg shadow-md p-6 border-r-4 border-purple-600">
            <h3 className="text-lg font-bold text-gray-800 mb-4 pb-2 border-b border-purple-200">
              البيانات الأساسية
            </h3>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-500 uppercase">الاسم</p>
                <p className="text-lg font-semibold">{profile.first_name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">النسب</p>
                <p className="text-lg font-semibold">{profile.last_name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">الجنس</p>
                <p className="text-lg font-semibold">
                  {profile.gender === "male" ? "ذكر" : "أنثى"}
                </p>
              </div>
            </div>
          </div>

          {/* Carte: Infos Kachaffah */}
          <div className="bg-white rounded-lg shadow-md p-6 border-r-4 border-red-600">
            <h3 className="text-lg font-bold text-gray-800 mb-4 pb-2 border-b border-red-200">
              معلومات الكشفية
            </h3>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-500 uppercase">الدورية</p>
                <p className="text-lg font-semibold">{patrol?.name || "N/A"}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">الدور</p>
                <p className="text-lg font-semibold">{role?.name || "N/A"}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">الدورية العليا</p>
                <p className="text-lg font-semibold">
                  {profile.is_high_patrol ? "✓ نعم" : "✗ لا"}
                </p>
              </div>
              {profile.is_high_patrol && highPatrolRole && (
                <div>
                  <p className="text-xs text-gray-500 uppercase">الدور في الدورية العليا</p>
                  <p className="text-lg font-semibold">{highPatrolRole.name}</p>
                </div>
              )}
            </div>
          </div>

          {/* Carte: Données Personnelles */}
          <div className="bg-white rounded-lg shadow-md p-6 border-r-4 border-green-600">
            <h3 className="text-lg font-bold text-gray-800 mb-4 pb-2 border-b border-green-200">
              تاريخ الميلاد
            </h3>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-500 uppercase">التاريخ</p>
                <p className="text-lg font-semibold">
                  {new Date(profile.birth_date).toLocaleDateString("ar-MA")}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">العمر</p>
                <p className="text-2xl font-bold text-green-600">{profile.age} سنة</p>
              </div>
            </div>
          </div>

          {/* Carte: الاتصال */}
          <div className="bg-white rounded-lg shadow-md p-6 border-r-4 border-blue-600">
            <h3 className="text-lg font-bold text-gray-800 mb-4 pb-2 border-b border-blue-200">
              معلومات الاتصال
            </h3>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-500 uppercase">الهاتف</p>
                <p className="text-lg font-semibold" dir="ltr">
                  {profile.user_phone}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Documents Tab */}
      {activeTab === "documents" && (
        <div className="space-y-4">
          <BadgeKeyFingerprint />
        </div>
      )}
    </Layout>
  );
}
