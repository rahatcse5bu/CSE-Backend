const mongoose = require("mongoose");
const Student = require("../models/Student");

const idEq = (a, b) => a.toString() === b.toString();

// POST /api/friends/request/:id  -> send a friend request to :id
exports.sendRequest = async (req, res, next) => {
  try {
    const targetId = req.params.id;
    if (!mongoose.isValidObjectId(targetId)) {
      return res.status(400).json({ message: "Invalid student id" });
    }
    if (idEq(targetId, req.userId)) {
      return res.status(400).json({ message: "You cannot friend yourself" });
    }

    const [me, target] = await Promise.all([
      Student.findById(req.userId),
      Student.findById(targetId),
    ]);
    if (!target) return res.status(404).json({ message: "Student not found" });

    if (me.friends.some((f) => idEq(f, targetId))) {
      return res.status(409).json({ message: "Already friends" });
    }
    if (me.sentRequests.some((r) => idEq(r, targetId))) {
      return res.status(409).json({ message: "Request already sent" });
    }
    // If the target already sent ME a request, accept it instead.
    if (me.friendRequests.some((r) => idEq(r, targetId))) {
      me.friendRequests.pull(targetId);
      me.friends.push(targetId);
      target.sentRequests.pull(req.userId);
      target.friends.push(req.userId);
      await Promise.all([me.save(), target.save()]);
      return res.json({ message: "You are now friends" });
    }

    me.sentRequests.push(targetId);
    target.friendRequests.push(req.userId);
    await Promise.all([me.save(), target.save()]);

    res.status(201).json({ message: "Friend request sent" });
  } catch (err) {
    next(err);
  }
};

// GET /api/friends/requests  -> incoming requests to me
exports.incomingRequests = async (req, res, next) => {
  try {
    const me = await Student.findById(req.userId).populate(
      "friendRequests",
      "fname lname username email bloodGroup"
    );
    res.json({ count: me.friendRequests.length, requests: me.friendRequests });
  } catch (err) {
    next(err);
  }
};

// GET /api/friends/requests/sent  -> requests I sent
exports.sentRequests = async (req, res, next) => {
  try {
    const me = await Student.findById(req.userId).populate(
      "sentRequests",
      "fname lname username email bloodGroup"
    );
    res.json({ count: me.sentRequests.length, requests: me.sentRequests });
  } catch (err) {
    next(err);
  }
};

// POST /api/friends/accept/:id
exports.acceptRequest = async (req, res, next) => {
  try {
    const fromId = req.params.id;
    if (!mongoose.isValidObjectId(fromId)) {
      return res.status(400).json({ message: "Invalid student id" });
    }

    const me = await Student.findById(req.userId);
    if (!me.friendRequests.some((r) => idEq(r, fromId))) {
      return res.status(404).json({ message: "No such friend request" });
    }
    const from = await Student.findById(fromId);
    if (!from) return res.status(404).json({ message: "Student not found" });

    me.friendRequests.pull(fromId);
    me.friends.push(fromId);
    from.sentRequests.pull(req.userId);
    from.friends.push(req.userId);
    await Promise.all([me.save(), from.save()]);

    res.json({ message: "Friend request accepted" });
  } catch (err) {
    next(err);
  }
};

// POST /api/friends/reject/:id
exports.rejectRequest = async (req, res, next) => {
  try {
    const fromId = req.params.id;
    if (!mongoose.isValidObjectId(fromId)) {
      return res.status(400).json({ message: "Invalid student id" });
    }

    const me = await Student.findById(req.userId);
    if (!me.friendRequests.some((r) => idEq(r, fromId))) {
      return res.status(404).json({ message: "No such friend request" });
    }

    me.friendRequests.pull(fromId);
    await Student.findByIdAndUpdate(fromId, {
      $pull: { sentRequests: req.userId },
    });
    await me.save();

    res.json({ message: "Friend request rejected" });
  } catch (err) {
    next(err);
  }
};

// GET /api/friends  -> my friends
exports.myFriends = async (req, res, next) => {
  try {
    const me = await Student.findById(req.userId).populate(
      "friends",
      "fname lname username email phone bloodGroup batches"
    );
    res.json({ count: me.friends.length, friends: me.friends });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/friends/:id  -> unfriend
exports.unfriend = async (req, res, next) => {
  try {
    const otherId = req.params.id;
    if (!mongoose.isValidObjectId(otherId)) {
      return res.status(400).json({ message: "Invalid student id" });
    }

    const me = await Student.findById(req.userId);
    if (!me.friends.some((f) => idEq(f, otherId))) {
      return res.status(404).json({ message: "Not in your friend list" });
    }

    me.friends.pull(otherId);
    await Student.findByIdAndUpdate(otherId, {
      $pull: { friends: req.userId },
    });
    await me.save();

    res.json({ message: "Unfriended" });
  } catch (err) {
    next(err);
  }
};

// POST /api/friends/poke/:id  -> poke a friend
exports.poke = async (req, res, next) => {
  try {
    const targetId = req.params.id;
    if (!mongoose.isValidObjectId(targetId)) {
      return res.status(400).json({ message: "Invalid student id" });
    }
    if (idEq(targetId, req.userId)) {
      return res.status(400).json({ message: "You cannot poke yourself" });
    }

    const me = await Student.findById(req.userId);
    if (!me.friends.some((f) => idEq(f, targetId))) {
      return res.status(403).json({ message: "You can only poke friends" });
    }

    await Student.findByIdAndUpdate(targetId, {
      $push: { pokes: { from: req.userId, at: new Date() } },
    });

    res.json({ message: "Poked!" });
  } catch (err) {
    next(err);
  }
};

// GET /api/friends/pokes  -> pokes I received
exports.myPokes = async (req, res, next) => {
  try {
    const me = await Student.findById(req.userId).populate(
      "pokes.from",
      "fname lname username"
    );
    res.json({ count: me.pokes.length, pokes: me.pokes });
  } catch (err) {
    next(err);
  }
};
