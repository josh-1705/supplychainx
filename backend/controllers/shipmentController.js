const Shipment =
require("../models/Shipment");

exports.createShipment =
async (req, res) => {

  try {

    const shipment =
      await Shipment.create(
        req.body
      );

    res.json(shipment);

  } catch (error) {

    res.status(500).json(error);
  }
};

exports.getShipments =
async (req, res) => {

  try {

    const shipments =
      await Shipment.find();

    res.json(shipments);

  } catch (error) {

    res.status(500).json(error);
  }
};