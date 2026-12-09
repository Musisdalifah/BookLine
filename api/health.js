
export default function handler(req, res) {
    res.status(200).json({
      status: "OK",
      application: "BookLine",
      message: "BookLine is running successfully",
      timestamp: new Date().toISOString()
    });
  }
  