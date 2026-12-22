// The review bench must never initialise patrol input, audio or autosaves.
if(location.hash==="#sound")import("./soundReview")
else if(location.hash.startsWith('#review'))import('./review')
else import('./game')
