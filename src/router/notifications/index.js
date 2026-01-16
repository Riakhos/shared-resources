import express from "express"
// import getNotification  from "./get_notification.js"
import postNotification from "./post_notification.js"
// import putNotification from "./put_notification.js"
// import deleteNotification from "./delete_notification.js"

const router = express.Router();

// router.use("/notifications", getNotification)
router.use("/notifications", postNotification)
// router.use("/notifications", putNotification)
// router.use("/notifications", deleteNotification)

export default router