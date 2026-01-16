import mongoose from 'mongoose';
import mongooseUniqueValidator from 'mongoose-unique-validator';
import { hashPassword, comparePassword } from "../utils/password.util.js";

const userSchema = mongoose.Schema(
	{
		firstname: {
			type: String,
			required: true,
			trim: true,
			maxlength: 50
		},
		lastname: {
			type: String,
			required: true,
			trim: true,
			maxlength: 50
		},
		email: {
			type: String,
			required: true,
			unique: true,
			lowercase: true
		},
		password: {
			type: String,
			required: true
		},
		birthdate: {
			type: Date,
			required: true
		},
		avatar: {
			type: String,
			default: null
		},
		bio: {
			type: String,
			default: null
		},
		role: {
			type: String,
			enum: ['view', 'edit', 'admin'],
			default: 'view'
		},
		isActive: {
			type: Boolean,
			default: true
		}
	},
	{ timestamps: true }
);

// Plugin pour garantir l'unicité des champs marqués comme `unique`
userSchema.plugin(mongooseUniqueValidator);

// Middleware pour hasher le mot de passe avant de sauvegarder
userSchema.pre("save", async function () {
	// Si le mot de passe n'est pas modifié, skip ce middleware
	if (!this.isModified("password")) {
		return;
	}

	try {
		this.password = await hashPassword(this.password);
	} catch (error) {
		throw error;
	}
});

// Méthode pour comparer les mots de passe
userSchema.methods.comparePassword = async function (candidatePassword) {
	return comparePassword(candidatePassword, this.password);
};

// Méthode pour récupérer le nom complet
userSchema.methods.getFullName = function () {
	return `${this.firstname} ${this.lastname}`;
};

// Méthode pour retourner l'utilisateur sans le mot de passe
userSchema.methods.toJSON = function () {
	const user = this.toObject();
	delete user.password;
	return user;
};

export default mongoose.model('User', userSchema);
