import express from "express"
import getResource  from "./get_resource.js"
import postResource from "./post_resource.js"
import putResource from "./put_resource.js"
import deleteResource from "./delete_resource.js"

const router = express.Router();

router.use("/resources", getResource)
router.use("/resources", postResource)
router.use("/resources", putResource)
router.use("/resources", deleteResource)

export default router