import BloodStock from "../models/bloodStockModel.js";



export const getHospitalStock = async (req, res) => {
  try {
    const stock = await BloodStock.findOne({ hospitalId: req.user._id });

    if (!stock) {
      return res.status(404).json({ message: "No stock found" });
    }

    const groups = [
      { _id: "A_positive", bloodGroup: "A+", units: stock.A_positive },
      { _id: "A_negative", bloodGroup: "A-", units: stock.A_negative },
      { _id: "B_positive", bloodGroup: "B+", units: stock.B_positive },
      { _id: "B_negative", bloodGroup: "B-", units: stock.B_negative },
      { _id: "O_positive", bloodGroup: "O+", units: stock.O_positive },
      { _id: "O_negative", bloodGroup: "O-", units: stock.O_negative },
      { _id: "AB_positive", bloodGroup: "AB+", units: stock.AB_positive },
      { _id: "AB_negative", bloodGroup: "AB-", units: stock.AB_negative }
    ];

    res.status(200).json({ stock: groups });

  } catch (error) {
    res.status(500).json({ message: "Error fetching stock", error });
  }
};


export const createHospitalStock = async (req, res) => {
  try {
    const existing = await BloodStock.findOne({ hospitalId: req.user._id });

    if (existing) {
      return res.status(400).json({ message: "Stock already exists" });
    }

    const zeroStock = {
      hospitalId: req.user._id,
      A_positive: 0,
      A_negative: 0,
      B_positive: 0,
      B_negative: 0,
      O_positive: 0,
      O_negative: 0,
      AB_positive: 0,
      AB_negative: 0,
    };

    const stock = await BloodStock.create(zeroStock);

    res.status(201).json(stock);
  } catch (error) {
    res.status(500).json({ message: "Error creating stock", error });
  }
};


export const updateHospitalStock = async (req, res) => {
  try {
    const { bloodGroup, amount, type } = req.body; // increase / decrease

    const stock = await BloodStock.findOne({ hospitalId: req.user._id });

    if (!stock) {
      return res.status(404).json({ message: "Stock not found" });
    }

    const group = bloodGroup; // e.g. "A_positive"

    if (stock[group] === undefined) {
      return res.status(400).json({ message: "Invalid blood group" });
    }

    if (type === "increase") {
      stock[group] += amount;
    } else if (type === "decrease") {
      if (stock[group] < amount) {
        return res.status(400).json({ message: "Insufficient stock" });
      }
      stock[group] -= amount;
    }

    await stock.save();

    res.status(200).json(stock);
  } catch (error) {
    res.status(500).json({ message: "Error updating stock", error });
  }
};


export const getAllHospitalsStock = async (req, res) => {
  try {
    const allStock = await BloodStock.find().populate(
      "hospitalId",
      "name email address city"
    );

    res.status(200).json(allStock);
  } catch (error) {
    res.status(500).json({ message: "Error fetching all stock", error });
  }
};


export const addStock = async (req , res) => {
    try{
        const { group , units} = req.body;
        const stock = await BloodStock.findOne({hospitalId: req.user._id});

        stock[group] += units;
        await stock.save();

        return res.status(200).json({
            success:true,
            message:"Stock added successfully",
            stock
        });
        }catch(error){
            return res.status(500).json({
                message:"Server error"
            });
        }

    }


    export const useStock = async (req , res) => {
        try{
            const {group , units} = req.body;

            const stock = await BloodStock.findOne({hospitalId: req.user._id});
           if(stock[group] < units){
            return res.status(400).json({
                message:"Not enough stock available"
            })
           }

           stock[group] -= units;
           await stock.save();
        
          return res.status(200).json({
      success: true,
      message: "Stock updated",
      stock,
    });
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
        }
    

