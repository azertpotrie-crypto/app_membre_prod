import { RequestHandler } from "express";
  import bcrypt from "bcryptjs";
  import jwt from "jsonwebtoken";
  import { randomInt } from "node:crypto";
  import { createClient, type SupabaseClient } from "@supabase/supabase-js";
  import { notifyChefsOfNewRegistration } from "./registrationNotify";
  import { MEMBER_TOKEN_AUDIENCE, type AuthenticatedRequest } from "../middleware/requireAuth";
import { consumeRegistrationPin, issueRegistrationPin } from "./registrationPin";
  
  function getSupabaseAdminClient() {
    const supabaseUrl = process.env.SUPABASE_URL || "";
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  
    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error("Missing Supabase admin credentials for document storage.");
    }
  
    return createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }
  
  
  function normalizeIdentifier(value: unknown): string {
    // Also lowercase: mobile keyboards (Android/APK) frequently auto-capitalize
    // the first letter of a text field (e.g. "e0001" -> "E0001"), which desktop
    // browsers don't do. Without this, a login typed correctly on a phone can
    // fail to match a record saved/typed with different casing on the web.
    return typeof value === "string" ? value.replace(/\s+/g, "").toLowerCase() : "";
  }
  
  function generateMemberId(gender: unknown): string {
    const prefix = typeof gender === "string" && gender.toLowerCase() === "female" ? "F" : "E";
    return `${prefix}${randomInt(1000, 10000)}`;
  }
  
  function isGeneratedIdConflict(error: { code?: string; message?: string; details?: string } | null): boolean {
    return error?.code === "23505" && /generated_id/i.test(`${error.message || ""} ${error.details || ""}`);
  }
  
  /**
   * Register a new user
   * Inserts user data into Supabase users table
   */
  export const handleGetRegistrationOptions: RequestHandler = async (_req, res) => {
    try {
      const adminClient = getSupabaseAdminClient();
      const [
        { data: patrols, error: patrolsError },
        { data: roles, error: rolesError },
        { data: highPatrolRoles, error: highPatrolRolesError },
      ] = await Promise.all([
        adminClient.from("patrols").select("id, name").order("name"),
        adminClient.from("roles").select("id, name").order("name"),
        adminClient.from("high_patrol_roles").select("id, name").order("name"),
      ]);

      if (patrolsError) throw patrolsError;
      if (rolesError) throw rolesError;
      if (highPatrolRolesError) throw highPatrolRolesError;

      return res.json({ patrols: patrols ?? [], roles: roles ?? [], highPatrolRoles: highPatrolRoles ?? [] });
    } catch (error) {
      console.error("Registration options error:", error);
      return res.status(500).json({ error: "Unable to load registration options" });
    }
  };
  
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const EMAIL_ALREADY_USED_MESSAGE = "هذا البريد الإلكتروني مسجّل مسبقًا.";

const isEmailAlreadyUsed = async (adminClient: SupabaseClient, email: string) => {
  const [user, pending] = await Promise.all([
    adminClient.from("users").select("id").eq("email", email).maybeSingle(),
    adminClient.from("pending_registrations").select("id").eq("email", email).maybeSingle(),
  ]);
  if (user.error) throw user.error;
  if (pending.error) throw pending.error;
  return Boolean(user.data || pending.data);
};

export const handleRequestRegistrationPin: RequestHandler = async (req, res) => {
  try {
    const email = normalizeIdentifier(req.body?.email);
    if (!EMAIL_PATTERN.test(email)) {
      return res.status(400).json({ error: "البريد الإلكتروني غير صحيح" });
    }

    const adminClient = getSupabaseAdminClient();
    if (await isEmailAlreadyUsed(adminClient, email)) {
      return res.status(409).json({ error: EMAIL_ALREADY_USED_MESSAGE });
    }

    await issueRegistrationPin(adminClient, email);
    return res.json({ success: true });
  } catch (error) {
    console.error("Erreur envoi PIN d'inscription:", error);
    return res.status(500).json({ error: "تعذر إرسال رمز التحقق عبر البريد الإلكتروني. حاول لاحقا." });
  }
};

export const handleRegister: RequestHandler = async (req, res) => {
    try {
      const {
        first_name,
        last_name,
        birth_date,
        gender,
        user_phone,
        patrol_id,
        role_id,
        is_high_patrol, high_patrol_role_id, additional_info, email,
        password,
        pin,
      } = req.body;
  
      const normalizedFirstName = normalizeIdentifier(first_name);
      const normalizedLastName = normalizeIdentifier(last_name);
      const normalizedUserPhone = normalizeIdentifier(user_phone);
      const normalizedEmail = normalizeIdentifier(email);
  
      // Validate required fields
      if (
        !normalizedFirstName ||
        !normalizedLastName ||
        !birth_date ||
        !gender ||
        !normalizedUserPhone ||
        !normalizedEmail ||
        !patrol_id ||
        !role_id ||
        !password
      ) {
        return res.status(400).json({ error: "Missing required fields" });
      }
  
      // Validate age (12-20 years)
      const birth = new Date(birth_date);
      if (isNaN(birth.getTime()) || birth > new Date()) {
        return res.status(400).json({ error: "Invalid birth date" });
      }
      const now = new Date();
      let memberAge = now.getFullYear() - birth.getFullYear();
      if (
        now.getMonth() < birth.getMonth() ||
        (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate())
      ) {
        memberAge--;
      }
      if (memberAge < 12 || memberAge > 20) {
        return res
          .status(400)
          .json({ error: "L'âge doit être compris entre 12 et 20 ans" });
      }
  
      const adminClient = getSupabaseAdminClient();

      if (await isEmailAlreadyUsed(adminClient, normalizedEmail)) {
        return res.status(409).json({ error: EMAIL_ALREADY_USED_MESSAGE });
      }

      if (is_high_patrol) {
        const { data: selectedRole } = await adminClient
          .from("roles")
          .select("name")
          .eq("id", role_id)
          .single();
        if (selectedRole?.name !== "رائد") {
          return res
            .status(400)
            .json({ error: "Seul le rôle رائد peut être membre de la haute patrouille" });
        }
      }

      const pinConsumed = await consumeRegistrationPin(
        adminClient,
        normalizedEmail,
        typeof pin === "string" ? pin.trim() : "",
      );
      if (!pinConsumed) {
        return res.status(400).json({ error: "الرمز غير صحيح أو منتهي الصلاحية أو مستعمل." });
      }

      const passwordHash = await bcrypt.hash(password, 12);
  
      const buildRow = () => ({
        generated_id: generateMemberId(gender),
        first_name: normalizedFirstName,
        last_name: normalizedLastName,
        birth_date,
        gender,
        user_phone: normalizedUserPhone,
        email: normalizedEmail,
        patrol_id,
        role_id,
        is_high_patrol: is_high_patrol || false, high_patrol_role_id: is_high_patrol ? high_patrol_role_id || null : null, additional_info,
        password: passwordHash,
        status: "pending" as const,
      });
  
      // Inscription = compte réellement créé, mais sur une table d'attente
      // séparée (pending_registrations), jamais directement dans "users".
      // La connexion (handleLogin) ne lit que "users", donc une demande en
      // attente ne peut déjà pas se connecter -- aucune garde supplémentaire
      // n'est nécessaire pour ça.
      let registrationResult = await adminClient
        .from("pending_registrations")
        .insert([buildRow()])
        .select()
        .single();
  
      for (let attempt = 1; attempt < 10 && isGeneratedIdConflict(registrationResult.error); attempt++) {
        registrationResult = await adminClient
          .from("pending_registrations")
          .insert([buildRow()])
          .select()
          .single();
      }
  
      const { data, error } = registrationResult;
      if (error) {
        console.error("Supabase error:", error);
        if (/mail/i.test(error.message) && /exist/i.test(error.message)) {
          return res.status(409).json({ error: EMAIL_ALREADY_USED_MESSAGE });
        }
        return res
          .status(400)
          .json({ error: error.message || "Registration failed" });
      }
  
      // Notifie les chefs par e-mail qu'une nouvelle demande attend leur
      // validation (best-effort : un échec d'envoi ne doit pas faire échouer
      // l'inscription, la demande reste visible dans le portail chefs).
      try {
        await notifyChefsOfNewRegistration(adminClient, data);
      } catch (notifyError) {
        console.error("Erreur notification chefs (inscription):", notifyError);
      }
  
      res.json({
        id: data.id,
        generated_id: data.generated_id,
        first_name: data.first_name,
        last_name: data.last_name,
        user_phone: data.user_phone,
        email: data.email,
        gender: data.gender,
        status: data.status,
      });
    } catch (error) {
      console.error("Error registering user:", error);
      res.status(500).json({ error: "Server error" });
    }
  };
  
  /**
   * Login user
   * Validates first_name, last_name, generated_id or UUID, and password against Supabase users table
   */
  export const handleLogin: RequestHandler = async (req, res) => {
    try {
      const { first_name, last_name, generated_id, uuid, password } = req.body;
      const normalizedFirstName = normalizeIdentifier(first_name);
      const normalizedLastName = normalizeIdentifier(last_name);
      const normalizedGeneratedId = normalizeIdentifier(generated_id);
      const normalizedUuid = typeof uuid === "string" ? uuid.trim().toLowerCase() : "";
  
      if (!normalizedFirstName || !normalizedLastName || (!normalizedGeneratedId && !normalizedUuid) || !password) {
        return res.status(400).json({
          error: "First name, last name, ID ou UUID, and password are required"
        });
      }
  
      // Compare normalized values so legacy rows containing accidental spaces remain usable.
      const { data: candidates, error } = await getSupabaseAdminClient()
        .from("users")
        .select("id, generated_id, first_name, last_name, user_phone, email, gender, password, payment_completed, documents_completed");
  
      const data = candidates?.find((candidate) =>
        normalizeIdentifier(candidate.first_name) === normalizedFirstName
        && normalizeIdentifier(candidate.last_name) === normalizedLastName
        && ((normalizedUuid && String(candidate.id).toLowerCase() === normalizedUuid)
          || (normalizedGeneratedId && normalizeIdentifier(candidate.generated_id) === normalizedGeneratedId))
      );
  
      if (error || !data) {
        console.error("Login error - user not found:", error);
        return res.status(401).json({
          error: "بيانات الدخول غير صحيحة - تأكد من الاسم ورقم العضو"
        });
      }
  
      const isHashedPassword = typeof data.password === "string" && data.password.startsWith("$2");
      const passwordMatches = isHashedPassword
        ? await bcrypt.compare(password, data.password)
        : password === data.password;
  
      if (!passwordMatches) {
        return res.status(401).json({
          error: "كلمة المرور غير صحيحة"
        });
      }
  
      if (!isHashedPassword) {
        await getSupabaseAdminClient()
          .from("users")
          .update({ password: await bcrypt.hash(password, 12) })
          .eq("id", data.id);
      }
  
      const jwtSecret = process.env.JWT_SECRET;
      if (!jwtSecret) {
        console.error("JWT_SECRET is not configured.");
        return res.status(500).json({ error: "Server configuration error" });
      }
  
      const token = jwt.sign({ user_id: data.id, aud: MEMBER_TOKEN_AUDIENCE }, jwtSecret, { expiresIn: "60d" });
  
      // 60-day auto-login duration (consistent between client local storage and server JWT token).
  
      // Return the existing user data plus the 20-day access token, matching
      // the client's persistent local session duration (see
      // client/lib/offline/sessionStore.ts). This keeps online API calls
      // valid for the whole lifetime of the local session instead of expiring
      // silently after the old 12h window while the member is still "logged in".
      res.json({
        id: data.id,
        generated_id: data.generated_id,
        first_name: data.first_name,
        last_name: data.last_name,
        user_phone: data.user_phone,
        email: data.email,
        gender: data.gender,
        payment_completed: !!data.payment_completed,
        documents_completed: !!data.documents_completed,
        token,
      });
    } catch (error) {
      console.error("Error logging in:", error);
      res.status(500).json({ error: "Server error" });
    }
  };
  
  /**
   * Get user profile
   * Returns logged-in user's full data (bypasses Supabase RLS via the admin
   * client -- this app authenticates with its own bcrypt+JWT system, not
   * Supabase Auth, so auth.uid() is never set and any RLS policy relying on
   * it would silently block every client-side read of the users table).
   */
  export const handleGetProfile: RequestHandler = async (req, res) => {
    try {
      const normalizedGeneratedId = normalizeIdentifier(req.query.generated_id);
  
      if (!normalizedGeneratedId) {
        return res.status(400).json({ error: "Generated ID is required" });
      }
  
      // Route protégée par requireAuth : un membre ne peut lire que son propre profil.
      const requesterId = (req as unknown as AuthenticatedRequest).user_id;
      const adminClient = getSupabaseAdminClient();
  
      const { data, error } = await adminClient
        .from("users")
        .select("*")
        .eq("id", requesterId)
        .maybeSingle();
  
      if (error || !data) {
        return res.status(404).json({ error: "User not found" });
      }
  
      if (normalizeIdentifier(data.generated_id) !== normalizedGeneratedId) {
        return res.status(403).json({ error: "Forbidden" });
      }
  
      let patrolName: string | null = null;
      let roleName: string | null = null;
      let highPatrolRoleName: string | null = null;
  
      if (data.patrol_id) {
        const { data: patrolData } = await adminClient
          .from("patrols")
          .select("id, name")
          .eq("id", data.patrol_id)
          .single();
        if (patrolData) patrolName = patrolData.name;
      }
  
      if (data.role_id) {
        const { data: roleData } = await adminClient
          .from("roles")
          .select("id, name")
          .eq("id", data.role_id)
          .single();
        if (roleData) roleName = roleData.name;
      }

      if (data.high_patrol_role_id) {
        const { data: highPatrolRoleData } = await adminClient
          .from("high_patrol_roles")
          .select("id, name")
          .eq("id", data.high_patrol_role_id)
          .single();
        if (highPatrolRoleData) highPatrolRoleName = highPatrolRoleData.name;
      }
  
      let age = 0;
      if (data.birth_date) {
        const birthDate = new Date(data.birth_date);
        const today = new Date();
        age = today.getFullYear() - birthDate.getFullYear();
        const hasHadBirthdayThisYear =
          today.getMonth() > birthDate.getMonth() ||
          (today.getMonth() === birthDate.getMonth() && today.getDate() >= birthDate.getDate());
        if (!hasHadBirthdayThisYear) age -= 1;
      }
  
      res.json({
        ...data,
        age,
        patrol_name: patrolName,
        role_name: roleName,
        high_patrol_role_name: highPatrolRoleName,
        password: undefined,
      });
    } catch (error) {
      console.error("Error getting profile:", error);
      res.status(500).json({ error: "Server error" });
    }
  };
