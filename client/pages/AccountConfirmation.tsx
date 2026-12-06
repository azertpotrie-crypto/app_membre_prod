import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { CheckCircle, Clock, Mail } from "lucide-react";

export default function AccountConfirmation() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as { firstName?: string; email?: string } | null;
  const firstName = state?.firstName ?? "";
  const email = state?.email ?? "";
  const [countdown, setCountdown] = useState(10);

  useEffect(() => {
    if (!state) { navigate("/register"); return; }
    const t = setInterval(() => setCountdown((n) => n - 1), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (countdown <= 0) navigate("/login");
  }, [countdown]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-lg max-w-md w-full p-8 text-center space-y-6">

        <div className="flex justify-center">
          <div className="w-20 h-20 rounded-full bg-amber-50 flex items-center justify-center">
            <Clock size={40} className="text-amber-500" />
          </div>
        </div>

        <div dir="rtl" className="space-y-2">
          <h1 className="text-2xl font-bold text-gray-900">حسابك قيد المراجعة</h1>
          <p className="text-gray-600 text-sm leading-relaxed">
            تم استلام طلبك بنجاح. يجب على أحد القادة التحقق من انتمائك إلى
            الكشفية الحسنية المغربية قبل تفعيل حسابك.
          </p>
        </div>

        <div className="border-t border-gray-100" />

        <div className="space-y-2">
          <h2 className="text-lg font-semibold text-gray-800">Compte en attente de validation</h2>
          {firstName && (
            <p className="text-gray-600 text-sm">Bonjour <strong>{firstName}</strong>,</p>
          )}
          <p className="text-gray-600 text-sm leading-relaxed">
            Un chef doit confirmer que vous faites partie des Scouts Hassania Marocains
            avant que vous puissiez accéder à votre compte.
          </p>
        </div>

        <div className="bg-blue-50 rounded-xl p-4 flex items-start gap-3 text-left">
          <Mail size={20} className="text-blue-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-blue-800">Email envoyé</p>
            <p className="text-xs text-blue-600 mt-0.5">
              Un code de confirmation a été envoyé à{" "}
              <strong>{email || "votre adresse email"}</strong>.
              Vérifiez également vos spams.
            </p>
          </div>
        </div>

        <div className="bg-gray-50 rounded-xl p-4 text-left space-y-3">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Prochaines étapes</p>
          <div className="flex items-start gap-3">
            <CheckCircle size={16} className="text-green-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-gray-600">Un chef reçoit une notification et examine votre demande.</p>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle size={16} className="text-green-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-gray-600">
              Une fois accepté, vous recevrez un email avec votre QR code,
              votre carte et votre fiche d'adhésion.
            </p>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle size={16} className="text-green-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-gray-600">Vous pourrez alors vous connecter normalement.</p>
          </div>
        </div>

        <p className="text-xs text-gray-400">
          Redirection vers la connexion dans{" "}
          <strong className="text-gray-600">{countdown}s</strong>…
        </p>

      </div>
    </div>
  );
}
