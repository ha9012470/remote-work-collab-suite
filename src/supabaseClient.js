// Temporary Mock - Replace with real Supabase later
// import { createClient } from '@supabase/supabase-js';

// const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
// const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY;

// export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// MOCK SUPABASE CLIENT (For Testing Only)
export const supabase = {
  auth: {
    signUp: async ({ email, password }) => {
      // Mock signup
      const user = { id: Date.now().toString(), email };
      localStorage.setItem('mockUser', JSON.stringify(user));
      return { data: { user }, error: null };
    },
    signInWithPassword: async ({ email, password }) => {
      // Mock login
      const user = { id: Date.now().toString(), email };
      localStorage.setItem('mockUser', JSON.stringify(user));
      return { data: { user, session: {} }, error: null };
    },
    signOut: async () => {
      localStorage.removeItem('mockUser');
      return { error: null };
    },
    getUser: async () => {
      const user = localStorage.getItem('mockUser');
      return { data: { user: user ? JSON.parse(user) : null } };
    },
    onAuthStateChange: (callback) => {
      return { data: { subscription: { unsubscribe: () => {} } } };
    },
  },
};

// Auth helper functions
export const signUp = async (email, password) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });
  return { data, error };
};

export const signIn = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return { data, error };
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  return { error };
};

export const getCurrentUser = async () => {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
};

export const onAuthStateChange = (callback) => {
  return supabase.auth.onAuthStateChange(callback);
};