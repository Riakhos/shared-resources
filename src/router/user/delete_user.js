import express from "express";
import User from "../../models/user.model.js";
import sendResponse from "../../utils/response.js";
import authenticate from "../../middlewares/authenticate.js";

const router = express.Router();

// Route DELETE /delete/:idUser : Supprimer un utilisateur (soft delete)
router.delete("/delete/:idUser", authenticate, async (req, res) => {
    try {
        const { idUser } = req.params;

        //* Soft delete: marquer l'utilisateur comme inactif
        const deletedUser = await User.findByIdAndUpdate(
        idUser,
        { isActive: false },
        { new: true }
        );

        if (!deletedUser) {
        return sendResponse(res, 404, "Utilisateur non trouvé.", null);
        }

        sendResponse(res, 200, "Utilisateur supprimé avec succès.", deletedUser);
    } catch (error) {
        console.error("Erreur lors de la suppression de l'utilisateur:", error);
        sendResponse(res, 500, "Erreur lors de la suppression de l'utilisateur.", {
        error: error.message,
        });
    }
});

export default router;
