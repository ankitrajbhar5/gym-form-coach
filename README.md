# Gym form coach

A web app that shows an animated demo in 3D of 68 gym exercises, then uses the camera to draw a guide line, count reps and suggest corrections during a set.

- `index.html`: page and styles
- `data.js`: exercises, machines and the three-day plan
- `coach.js`: guide line, rep counting and form checks
- `app.js`: pages, demo, camera and body tracking
- `figure3d.js`: the 3D figure, equipment and turning controls
- `three.min.js`: three.js r160 (MIT)
- `movenet.json`: MoveNet SinglePose Lightning model (Google, Apache 2.0)
- `tf.min.js`: TensorFlow.js 4.22.0 (Google, Apache 2.0)

There is no build step. Serve the folder over HTTPS, because browsers block the camera on plain HTTP. Body tracking runs on the device, and no video is uploaded.

The guide line is an estimate based on body size. It does not replace a trainer.
