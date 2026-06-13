const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const {
  sendRequest,
  incomingRequests,
  sentRequests,
  acceptRequest,
  rejectRequest,
  myFriends,
  unfriend,
  poke,
  myPokes,
} = require("../controllers/friendController");

// All friend routes require auth
router.use(auth);

router.get("/", myFriends); // my friends
router.delete("/:id", unfriend); // unfriend

router.post("/request/:id", sendRequest); // send a friend request
router.get("/requests", incomingRequests); // requests sent to me
router.get("/requests/sent", sentRequests); // requests I sent
router.post("/accept/:id", acceptRequest);
router.post("/reject/:id", rejectRequest);

router.post("/poke/:id", poke); // poke a friend
router.get("/pokes", myPokes); // pokes I received

module.exports = router;
