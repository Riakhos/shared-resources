import express from "express";
import User from "../../models/user.model.js";
import sendResponse from "../../utils/response.js";
import authenticate from "../../middlewares/authenticate.js";

const router = express.Router();

// Route GET /all : Récupérer tous les utilisateurs
router.get("/all", async (req, res) => {
	try {
		//* Récupérer tous les utilisateurs (actifs seulement)
		const users = await User.find({ isActive: true });
		sendResponse(res, 200, "Liste des utilisateurs récupérée.", users);
	} catch (error) {
		console.error("Erreur lors de la récupération des utilisateurs:", error);
		sendResponse(res, 500, "Erreur serveur lors de la récupération.", { error: error.message });
	}
});

// Route GET /find/:idUser : Trouver un utilisateur par ID
router.get("/find/:idUser", async (req, res) => {
	try {
		const { idUser } = req.params;
		//* Rechercher l'utilisateur par idUser MongoDB (actif seulement)
		const user = await User.findOne({ _id: idUser, isActive: true });

		if (!user) {
			return sendResponse(res, 404, "Utilisateur non trouvé.", null);
		}

		sendResponse(res, 200, "Utilisateur trouvé.", user);
	} catch (error) {
		console.error("Erreur lors de la récupération de l'utilisateur:", error);
		sendResponse(res, 500, "Erreur serveur.", { error: error.message });
	}
});

export default router;