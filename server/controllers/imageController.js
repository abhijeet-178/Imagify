import jwt from 'jsonwebtoken';
import FormData from 'form-data';
import axios from 'axios';
import userModel from "../models/userModel.js";

export const generateImage = async (req, res) => {
  try {
    const { prompt } = req.body;

    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ success: false, message: "No token provided" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.id;

    const user = await userModel.findById(userId);

    if (!user || !prompt) {
      return res.json({ success: false, message: 'missing details' });
    }

    if (user.creditBalance <= 0) {
      return res.json({ success: false, message: 'No credit Balance', creditBalance: user.creditBalance });
    }

    const formData = new FormData();
    formData.append('prompt', prompt);

    const { data } = await axios.post(
      'https://clipdrop-api.co/text-to-image/v1',
      formData,
      {
        headers: {
          'x-api-key': process.env.CLIPDROP_API,
          ...formData.getHeaders(), // <-- VERY IMPORTANT for multipart/form-data
        },
        responseType: 'arraybuffer'
      }
    );

    const base64Image = Buffer.from(data, 'binary').toString('base64');
    const resultImage = `data:image/png;base64,${base64Image}`;

    await userModel.findByIdAndUpdate(user._id, {
      creditBalance: user.creditBalance - 1
    });

    res.json({
      success: true,
      message: "Image Generated",
      creditBalance: user.creditBalance - 1,
      resultImage
    });

  } catch (error) {
    console.error("generateImage error:", error);
    res.json({ success: false, message: error.message });
  }
};
