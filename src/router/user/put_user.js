import express from "express";
import { validate } from "../../middlewares/validate.middleware.js";
import { updateUserSchema } from "../../middlewares/user.validation.js";
import User from "../../models/user.model.js";
import sendResponse from "../../utils/response.js";
import authenticate from "../../middlewares/authenticate.js";

const router = express.Router();

// Route PUT /update/:idUser : Mettre à jour un utilisateur
router.put("/update/:idUser", authenticate, validate(updateUserSchema), async (req, res) => {
	try {
		const { idUser } = req.params;
		const { firstname, lastname, avatar, bio, role } = req.body;

		//* Construire l'objet des mises à jour (seulement les champs autorisés)
		const updates = {};
		if (firstname !== undefined) updates.firstname = firstname;
		if (lastname !== undefined) updates.lastname = lastname;
		if (avatar !== undefined) updates.avatar = avatar;
		if (bio !== undefined) updates.bio = bio;
		if (role !== undefined) updates.role = role;

		//* Trouver et mettre à jour l'utilisateur
		const updatedUser = await User.findByIdAndUpdate(idUser, updates, {
			new: true,
			runValidators: true,
		});

		if (!updatedUser) {
			return sendResponse(res, 404, "Utilisateur non trouvé.", null);
		}

		sendResponse(res, 200, "Utilisateur mis à jour avec succès.", updatedUser);
	} catch (error) {
		console.error("Erreur lors de la mise à jour de l'utilisateur:", error);
		sendResponse(res, 500, "Erreur lors de la mise à jour de l'utilisateur.", { error: error.message });
	}
});

export default router;