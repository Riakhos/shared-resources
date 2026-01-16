import express from "express"
import getUser  from "./get_user.js"
import postUser from "./post_user.js"
import putUser from "./put_user.js"
import deleteUser from "./delete_user.js"

const router = express.Router();

router.use("/user", getUser)
router.use("/user", postUser)
router.use("/user", putUser)
router.use("/user", deleteUser)

export default router