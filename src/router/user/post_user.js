import express from "express";
import { validate } from "../../middlewares/validate.middleware.js";
import { createUserSchema } from "../../middlewares/user.validation.js";
import User from "../../models/user.model.js";
import sendResponse from "../../utils/response.js";

const router = express.Router();

// Route POST /add : Ajouter un nouvel utilisateur
router.post("/add", validate(createUserSchema), async (req, res) => {
	try {
		const { firstname, lastname, email, password, birthdate } = req.body;

		//* Vérifier que l'email n'existe pas déjà
		const existingUser = await User.findOne({ email: email.toLowerCase() });
		if (existingUser) {
			return sendResponse(res, 400, "Cet email est déjà utilisé.", null);
		}

		//* Créer un nouvel utilisateur
		const newUser = new User({ firstname, lastname, email, password, birthdate });
		//* Sauvegarder l'utilisateur dans MongoDB (password hashé auto)
		const savedUser = await newUser.save();

		sendResponse(res, 201, "Utilisateur ajouté avec succès.", savedUser);
	} catch (error) {
		console.error("Erreur lors de l'ajout de l'utilisateur:", error);
		sendResponse(res, 500, "Erreur lors de l'ajout de l'utilisateur.", { error: error.message });
	}
});

export default router;