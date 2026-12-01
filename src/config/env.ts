function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

// Getters, so a missing variable fails the request that needs it rather than the build.
export const env = {
  get openrouterKey() {
    return required("OPENROUTER_API_KEY");
  },
  get supabaseUrl() {
    return required("NEXT_PUBLIC_SUPABASE_URL");
  },
  get supabaseSecretKey() {
    return required("SUPABASE_SECRET_KEY");
  },
  get firebaseProjectId() {
    return required("NEXT_PUBLIC_FIREBASE_PROJECT_ID");
  },
};
