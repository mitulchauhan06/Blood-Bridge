import React, { useState } from "react";

const StockModal = ({ group, type, onClose, onSubmit }) => {
  const [units, setUnits] = useState(1);

  const increase = () => setUnits(prev => prev + 1);
  const decrease = () => units > 1 && setUnits(prev => prev - 1);

  return (
    <div className="modal-backdrop">
      <div className="modal-box">
        <h2>{type === "add" ? "Add Units" : "Use Units"} - {group}</h2>

        <div className="counter-row">
          <button onClick={decrease} className="counter-btn">−</button>
          <span className="units-display">{units}</span>
          <button onClick={increase} className="counter-btn">+</button>
        </div>

        <button className="confirm-btn" onClick={() => onSubmit(units)}>
          Confirm
        </button>

        <button className="cancel-btn" onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
};

export default StockModal;
