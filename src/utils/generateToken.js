import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.join(__dirname, "../../.env");

dotenv.config({ path: envPath });

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
	console.error("❌ Erreur: JWT_SECRET n'est pas défini dans le fichier .env");
	process.exit(1);
}

// Liste des utilisateurs pour lesquels générer des tokens
const users = [
	{
		_id: "6968ae91a4c836f76d3fb778",
		firstname: "Jean",
		lastname: "Dupont",
		email: "jean.dupont@example.com",
		birthdate: "1990-05-12T00:00:00.000Z",
		avatar: null,
		bio: null,
		role: "view",
		isActive: true,
		createdAt: "2026-01-15T09:08:33.808Z",
		updatedAt: "2026-01-15T09:08:33.808Z",
		__v: 0
	},
	{
		_id: "6968aeeda4c836f76d3fb77d",
		firstname: "Marie",
		lastname: "Martin",
		email: "marie.martin@example.com",
		birthdate: "1995-09-23T00:00:00.000Z",
		avatar: null,
		bio: null,
		role: "view",
		isActive: true,
		createdAt: "2026-01-15T09:10:05.748Z",
		updatedAt: "2026-01-15T09:10:05.748Z",
		__v: 0
	},
	{
		_id: "6968af31a4c836f76d3fb782",
		firstname: "Lucas",
		lastname: "Bernard",
		email: "lucas.bernard@example.com",
		birthdate: "2000-01-08T00:00:00.000Z",
		avatar: null,
		bio: null,
		role: "view",
		isActive: true,
		createdAt: "2026-01-15T09:11:13.119Z",
		updatedAt: "2026-01-15T09:11:13.119Z",
		__v: 0
	}
];

console.log("\n🔐 Génération des tokens JWT\n" + "=".repeat(50));

users.forEach((user) => {
	try {
		const payload = { id: user._id };
		const token = jwt.sign(payload, JWT_SECRET, {
			expiresIn: "10h"
		});

		console.log(`\n👤 ${user.firstname} ${user.lastname} (${user.email})`);
		console.log(`🔑 Token: ${token}`);
	} catch (error) {
		console.error(`❌ Erreur pour ${user.email}:`, error.message);
	}
});

console.log("\n" + "=".repeat(50));
console.log("✅ Copiez le token ci-dessus et collez-le dans:");
