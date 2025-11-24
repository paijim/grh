// import NextAuth from "next-auth";
// import CredentialsProvider from "next-auth/providers/credentials";

// export default NextAuth({
//   providers: [
//     CredentialsProvider({
//       name: "Credentials",
//       credentials: {
//         email: { label: "Email", type: "text" },
//         password: { label: "Password", type: "password" },
//       },
//       async authorize(credentials) {
//         // Exemple simplifié
//         if (
//           credentials.email === "test@test.com" &&
//           credentials.password === "1234"
//         ) {
//           return { id: 1, name: "Utilisateur Test", email: "test@test.com" };
//         }
//         return null;
//       },
//     }),
//   ],
//   session: {
//     strategy: "jwt",
//   },
//   secret: process.env.JWT_SECRET,
// });


import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";

export default NextAuth({
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        // Exemple simplifié
        if (
          credentials.email === "test@test.com" &&
          credentials.password === "1234"
        ) {
          return { id: 1, name: "Utilisateur Test", username: "utilisateur_test", email: "test@test.com" };

        }
        return null;
      },
    }),
  ],

  session: {
    strategy: "jwt",
  },

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.username = user.username;
        token.email = user.email;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.username = token.name;
        session.user.email = token.email;
      }
      return session;
    },
  },

  secret: process.env.JWT_SECRET,
});
