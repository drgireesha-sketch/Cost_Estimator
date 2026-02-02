import React, { useState, useEffect } from 'react';
import { Calculator, Package, Wrench, Building2, TrendingUp, FileText, Download, Plus, Trash2, Save, FolderOpen } from 'lucide-react';

const CostEstimatorApp = () => {
  // Load saved estimates from localStorage
  const loadSavedEstimates = () => {
    try {
      const saved = localStorage.getItem('savedEstimates');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  };

  const [productName, setProductName] = useState('');
  const [quantity, setQuantity] = useState(1000);
  
  // Material costs
  const [materials, setMaterials] = useState([
    { id: 1, name: 'Raw Material A', unitCost: 0, quantity: 0, unit: 'kg' }
  ]);
  
  // Labor costs
  const [laborHours, setLaborHours] = useState(2);
  const [laborRate, setLaborRate] = useState(25);
  
  // Overhead percentages
  const [manufacturingOverhead, setManufacturingOverhead] = useState(30);
  const [administrativeOverhead, setAdministrativeOverhead] = useState(15);
  const [marketingOverhead, setMarketingOverhead] = useState(10);
  
  // Additional costs
  const [toolingCost, setToolingCost] = useState(0);
  const [packagingCostPerUnit, setPackagingCostPerUnit] = useState(0.50);
  const [shippingCostPerUnit, setShippingCostPerUnit] = useState(1.00);
  
  // Profit margin
  const [profitMargin, setProfitMargin] = useState(20);
  
  // Saved estimates
  const [savedEstimates, setSavedEstimates] = useState(loadSavedEstimates());
  const [showSaved, setShowSaved] = useState(false);

  // Calculate totals
  const calculateCosts = () => {
    // Material cost per unit
    const materialCostPerUnit = materials.reduce((sum, mat) => {
      return sum + (mat.unitCost * mat.quantity);
    }, 0);
    
    // Labor cost per unit
    const laborCostPerUnit = laborHours * laborRate;
    
    // Direct costs per unit
    const directCostPerUnit = materialCostPerUnit + laborCostPerUnit + packagingCostPerUnit;
    
    // Tooling amortized per unit
    const toolingPerUnit = toolingCost / quantity;
    
    // Prime cost per unit
    const primeCostPerUnit = directCostPerUnit + toolingPerUnit;
    
    // Manufacturing overhead
    const mfgOverheadPerUnit = primeCostPerUnit * (manufacturingOverhead / 100);
    
    // Factory cost per unit
    const factoryCostPerUnit = primeCostPerUnit + mfgOverheadPerUnit;
    
    // Administrative overhead
    const adminOverheadPerUnit = factoryCostPerUnit * (administrativeOverhead / 100);
    
    // Cost of goods sold per unit
    const cogsPerUnit = factoryCostPerUnit + adminOverheadPerUnit + shippingCostPerUnit;
    
    // Marketing overhead
    const marketingOverheadPerUnit = cogsPerUnit * (marketingOverhead / 100);
    
    // Total cost per unit
    const totalCostPerUnit = cogsPerUnit + marketingOverheadPerUnit;
    
    // Target selling price
    const sellingPrice = totalCostPerUnit / (1 - profitMargin / 100);
    
    // Profit per unit
    const profitPerUnit = sellingPrice - totalCostPerUnit;
    
    return {
      materialCostPerUnit,
      laborCostPerUnit,
      directCostPerUnit,
      toolingPerUnit,
      primeCostPerUnit,
      mfgOverheadPerUnit,
      factoryCostPerUnit,
      adminOverheadPerUnit,
      cogsPerUnit,
      marketingOverheadPerUnit,
      totalCostPerUnit,
      sellingPrice,
      profitPerUnit,
      totalRevenue: sellingPrice * quantity,
      totalProfit: profitPerUnit * quantity
    };
  };

  const costs = calculateCosts();

  // Material management
  const addMaterial = () => {
    setMaterials([...materials, {
      id: Date.now(),
      name: '',
      unitCost: 0,
      quantity: 0,
      unit: 'kg'
    }]);
  };

  const removeMaterial = (id) => {
    setMaterials(materials.filter(m => m.id !== id));
  };

  const updateMaterial = (id, field, value) => {
    setMaterials(materials.map(m => 
      m.id === id ? { ...m, [field]: value } : m
    ));
  };

  // Save estimate
  const saveEstimate = () => {
    if (!productName.trim()) {
      alert('Please enter a product name');
      return;
    }
    
    const estimate = {
      id: Date.now(),
      productName,
      date: new Date().toISOString(),
      quantity,
      materials,
      laborHours,
      laborRate,
      manufacturingOverhead,
      administrativeOverhead,
      marketingOverhead,
      toolingCost,
      packagingCostPerUnit,
      shippingCostPerUnit,
      profitMargin,
      costs
    };
    
    const updated = [...savedEstimates, estimate];
    setSavedEstimates(updated);
    localStorage.setItem('savedEstimates', JSON.stringify(updated));
    alert('Estimate saved successfully!');
  };

  // Load estimate
  const loadEstimate = (estimate) => {
    setProductName(estimate.productName);
    setQuantity(estimate.quantity);
    setMaterials(estimate.materials);
    setLaborHours(estimate.laborHours);
    setLaborRate(estimate.laborRate);
    setManufacturingOverhead(estimate.manufacturingOverhead);
    setAdministrativeOverhead(estimate.administrativeOverhead);
    setMarketingOverhead(estimate.marketingOverhead);
    setToolingCost(estimate.toolingCost);
    setPackagingCostPerUnit(estimate.packagingCostPerUnit);
    setShippingCostPerUnit(estimate.shippingCostPerUnit);
    setProfitMargin(estimate.profitMargin);
    setShowSaved(false);
  };

  // Delete estimate
  const deleteEstimate = (id) => {
    const updated = savedEstimates.filter(e => e.id !== id);
    setSavedEstimates(updated);
    localStorage.setItem('savedEstimates', JSON.stringify(updated));
  };

  // Generate report
  const generateReport = () => {
    const report = `
PRODUCT COST ESTIMATION REPORT
================================
Product: ${productName || 'Untitled Product'}
Date: ${new Date().toLocaleDateString()}
Production Quantity: ${quantity.toLocaleString()} units

MATERIAL COSTS
--------------
${materials.map(m => `${m.name || 'Material'}: ${m.quantity} ${m.unit} @ $${m.unitCost.toFixed(2)}/${m.unit} = $${(m.quantity * m.unitCost).toFixed(2)}`).join('\n')}
Material Cost per Unit: $${costs.materialCostPerUnit.toFixed(2)}

LABOR COSTS
-----------
Labor Hours per Unit: ${laborHours} hrs
Labor Rate: $${laborRate.toFixed(2)}/hr
Labor Cost per Unit: $${costs.laborCostPerUnit.toFixed(2)}

DIRECT COSTS
------------
Material Cost: $${costs.materialCostPerUnit.toFixed(2)}
Labor Cost: $${costs.laborCostPerUnit.toFixed(2)}
Packaging Cost: $${packagingCostPerUnit.toFixed(2)}
Direct Cost per Unit: $${costs.directCostPerUnit.toFixed(2)}

TOOLING & AMORTIZATION
----------------------
Total Tooling Cost: $${toolingCost.toFixed(2)}
Tooling per Unit: $${costs.toolingPerUnit.toFixed(2)}

PRIME COST
----------
Prime Cost per Unit: $${costs.primeCostPerUnit.toFixed(2)}

OVERHEADS
---------
Manufacturing Overhead (${manufacturingOverhead}%): $${costs.mfgOverheadPerUnit.toFixed(2)}
Factory Cost per Unit: $${costs.factoryCostPerUnit.toFixed(2)}

Administrative Overhead (${administrativeOverhead}%): $${costs.adminOverheadPerUnit.toFixed(2)}
Shipping Cost: $${shippingCostPerUnit.toFixed(2)}
Cost of Goods Sold per Unit: $${costs.cogsPerUnit.toFixed(2)}

Marketing Overhead (${marketingOverhead}%): $${costs.marketingOverheadPerUnit.toFixed(2)}

TOTAL COST & PRICING
--------------------
Total Cost per Unit: $${costs.totalCostPerUnit.toFixed(2)}
Target Profit Margin: ${profitMargin}%
Target Selling Price: $${costs.sellingPrice.toFixed(2)}
Profit per Unit: $${costs.profitPerUnit.toFixed(2)}

BATCH TOTALS
------------
Total Revenue: $${costs.totalRevenue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
Total Profit: $${costs.totalProfit.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
Total Cost: $${(costs.totalCostPerUnit * quantity).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
    `.trim();

    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${productName || 'cost-estimate'}-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%)',
      fontFamily: '"Outfit", "Inter", system-ui, sans-serif',
      padding: '2rem',
      color: '#e2e8f0'
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');
        
        * {
          box-sizing: border-box;
        }
        
        input, select {
          font-family: inherit;
        }
        
        .glass-card {
          background: rgba(30, 41, 59, 0.6);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(148, 163, 184, 0.1);
          border-radius: 16px;
          padding: 1.5rem;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
        }
        
        .input-field {
          width: 100%;
          padding: 0.75rem 1rem;
          background: rgba(15, 23, 42, 0.6);
          border: 1px solid rgba(148, 163, 184, 0.2);
          border-radius: 8px;
          color: #e2e8f0;
          font-size: 0.95rem;
          transition: all 0.2s;
        }
        
        .input-field:focus {
          outline: none;
          border-color: #3b82f6;
          background: rgba(15, 23, 42, 0.8);
        }
        
        .btn {
          padding: 0.75rem 1.5rem;
          border: none;
          border-radius: 8px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.95rem;
        }
        
        .btn-primary {
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
          color: white;
        }
        
        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
        }
        
        .btn-secondary {
          background: rgba(148, 163, 184, 0.1);
          color: #e2e8f0;
          border: 1px solid rgba(148, 163, 184, 0.2);
        }
        
        .btn-secondary:hover {
          background: rgba(148, 163, 184, 0.2);
        }
        
        .btn-danger {
          background: rgba(239, 68, 68, 0.1);
          color: #f87171;
          border: 1px solid rgba(239, 68, 68, 0.3);
        }
        
        .btn-danger:hover {
          background: rgba(239, 68, 68, 0.2);
        }
        
        .cost-breakdown-item {
          display: flex;
          justify-content: space-between;
          padding: 0.75rem 0;
          border-bottom: 1px solid rgba(148, 163, 184, 0.1);
        }
        
        .cost-breakdown-item:last-child {
          border-bottom: none;
        }
        
        .highlight-box {
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(37, 99, 235, 0.1) 100%);
          border: 1px solid rgba(59, 130, 246, 0.3);
          border-radius: 12px;
          padding: 1.5rem;
          margin: 1rem 0;
        }
        
        .section-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
          padding-bottom: 0.75rem;
          border-bottom: 2px solid rgba(148, 163, 184, 0.2);
        }
        
        .material-row {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr 1fr 0.5fr;
          gap: 0.75rem;
          margin-bottom: 0.75rem;
          align-items: center;
        }
        
        @media (max-width: 768px) {
          .material-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      {/* Header */}
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <Calculator size={48} color="#3b82f6" />
            <h1 style={{ 
              fontSize: '3rem', 
              fontWeight: '700',
              background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              margin: 0
            }}>
              Product Cost Estimator
            </h1>
          </div>
          <p style={{ fontSize: '1.15rem', color: '#94a3b8', margin: 0 }}>
            Comprehensive cost analysis tool for design engineers
          </p>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
          <button onClick={saveEstimate} className="btn btn-primary">
            <Save size={18} />
            Save Estimate
          </button>
          <button onClick={() => setShowSaved(!showSaved)} className="btn btn-secondary">
            <FolderOpen size={18} />
            Saved Estimates ({savedEstimates.length})
          </button>
          <button onClick={generateReport} className="btn btn-secondary">
            <Download size={18} />
            Export Report
          </button>
        </div>

        {/* Saved Estimates Panel */}
        {showSaved && savedEstimates.length > 0 && (
          <div className="glass-card" style={{ marginBottom: '2rem' }}>
            <h3 style={{ marginTop: 0 }}>Saved Estimates</h3>
            <div style={{ display: 'grid', gap: '1rem' }}>
              {savedEstimates.map(est => (
                <div key={est.id} style={{ 
                  background: 'rgba(15, 23, 42, 0.4)',
                  padding: '1rem',
                  borderRadius: '8px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div>
                    <div style={{ fontWeight: '600', marginBottom: '0.25rem' }}>{est.productName}</div>
                    <div style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                      {new Date(est.date).toLocaleDateString()} • {est.quantity.toLocaleString()} units • ${est.costs.sellingPrice.toFixed(2)}/unit
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={() => loadEstimate(est)} className="btn btn-secondary" style={{ padding: '0.5rem 1rem' }}>
                      Load
                    </button>
                    <button onClick={() => deleteEstimate(est.id)} className="btn btn-danger" style={{ padding: '0.5rem 1rem' }}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
          {/* Left Column - Inputs */}
          <div>
            {/* Basic Info */}
            <div className="glass-card" style={{ marginBottom: '2rem' }}>
              <div className="section-header">
                <Package size={24} color="#3b82f6" />
                <h2 style={{ margin: 0, fontSize: '1.5rem' }}>Product Information</h2>
              </div>
              
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8', fontSize: '0.9rem' }}>
                  Product Name
                </label>
                <input 
                  type="text"
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  className="input-field"
                  placeholder="Enter product name"
                />
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8', fontSize: '0.9rem' }}>
                  Production Quantity
                </label>
                <input 
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="input-field"
                  min="1"
                />
              </div>
            </div>

            {/* Materials */}
            <div className="glass-card" style={{ marginBottom: '2rem' }}>
              <div className="section-header">
                <Package size={24} color="#3b82f6" />
                <h2 style={{ margin: 0, fontSize: '1.5rem' }}>Materials</h2>
              </div>
              
              {materials.map((material, index) => (
                <div key={material.id} className="material-row">
                  <input 
                    type="text"
                    value={material.name}
                    onChange={(e) => updateMaterial(material.id, 'name', e.target.value)}
                    className="input-field"
                    placeholder="Material name"
                  />
                  <input 
                    type="number"
                    value={material.unitCost}
                    onChange={(e) => updateMaterial(material.id, 'unitCost', Number(e.target.value))}
                    className="input-field"
                    placeholder="Unit cost"
                    step="0.01"
                  />
                  <input 
                    type="number"
                    value={material.quantity}
                    onChange={(e) => updateMaterial(material.id, 'quantity', Number(e.target.value))}
                    className="input-field"
                    placeholder="Qty"
                    step="0.01"
                  />
                  <select
                    value={material.unit}
                    onChange={(e) => updateMaterial(material.id, 'unit', e.target.value)}
                    className="input-field"
                  >
                    <option value="kg">kg</option>
                    <option value="g">g</option>
                    <option value="lbs">lbs</option>
                    <option value="m">m</option>
                    <option value="ft">ft</option>
                    <option value="pcs">pcs</option>
                    <option value="L">L</option>
                  </select>
                  <button 
                    onClick={() => removeMaterial(material.id)}
                    className="btn btn-danger"
                    style={{ padding: '0.5rem' }}
                    disabled={materials.length === 1}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              
              <button onClick={addMaterial} className="btn btn-secondary" style={{ marginTop: '0.5rem' }}>
                <Plus size={18} />
                Add Material
              </button>
            </div>

            {/* Labor */}
            <div className="glass-card" style={{ marginBottom: '2rem' }}>
              <div className="section-header">
                <Wrench size={24} color="#3b82f6" />
                <h2 style={{ margin: 0, fontSize: '1.5rem' }}>Labor</h2>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8', fontSize: '0.9rem' }}>
                    Labor Hours per Unit
                  </label>
                  <input 
                    type="number"
                    value={laborHours}
                    onChange={(e) => setLaborHours(Number(e.target.value))}
                    className="input-field"
                    step="0.1"
                    min="0"
                  />
                </div>
                
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8', fontSize: '0.9rem' }}>
                    Labor Rate ($/hr)
                  </label>
                  <input 
                    type="number"
                    value={laborRate}
                    onChange={(e) => setLaborRate(Number(e.target.value))}
                    className="input-field"
                    step="0.5"
                    min="0"
                  />
                </div>
              </div>
            </div>

            {/* Additional Costs */}
            <div className="glass-card" style={{ marginBottom: '2rem' }}>
              <div className="section-header">
                <FileText size={24} color="#3b82f6" />
                <h2 style={{ margin: 0, fontSize: '1.5rem' }}>Additional Costs</h2>
              </div>
              
              <div style={{ display: 'grid', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8', fontSize: '0.9rem' }}>
                    Tooling Cost (Total)
                  </label>
                  <input 
                    type="number"
                    value={toolingCost}
                    onChange={(e) => setToolingCost(Number(e.target.value))}
                    className="input-field"
                    step="100"
                    min="0"
                  />
                </div>
                
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8', fontSize: '0.9rem' }}>
                    Packaging Cost (per unit)
                  </label>
                  <input 
                    type="number"
                    value={packagingCostPerUnit}
                    onChange={(e) => setPackagingCostPerUnit(Number(e.target.value))}
                    className="input-field"
                    step="0.1"
                    min="0"
                  />
                </div>
                
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8', fontSize: '0.9rem' }}>
                    Shipping Cost (per unit)
                  </label>
                  <input 
                    type="number"
                    value={shippingCostPerUnit}
                    onChange={(e) => setShippingCostPerUnit(Number(e.target.value))}
                    className="input-field"
                    step="0.1"
                    min="0"
                  />
                </div>
              </div>
            </div>

            {/* Overheads */}
            <div className="glass-card">
              <div className="section-header">
                <Building2 size={24} color="#3b82f6" />
                <h2 style={{ margin: 0, fontSize: '1.5rem' }}>Overheads & Margin</h2>
              </div>
              
              <div style={{ display: 'grid', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8', fontSize: '0.9rem' }}>
                    Manufacturing Overhead (%)
                  </label>
                  <input 
                    type="number"
                    value={manufacturingOverhead}
                    onChange={(e) => setManufacturingOverhead(Number(e.target.value))}
                    className="input-field"
                    step="1"
                    min="0"
                  />
                </div>
                
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8', fontSize: '0.9rem' }}>
                    Administrative Overhead (%)
                  </label>
                  <input 
                    type="number"
                    value={administrativeOverhead}
                    onChange={(e) => setAdministrativeOverhead(Number(e.target.value))}
                    className="input-field"
                    step="1"
                    min="0"
                  />
                </div>
                
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8', fontSize: '0.9rem' }}>
                    Marketing Overhead (%)
                  </label>
                  <input 
                    type="number"
                    value={marketingOverhead}
                    onChange={(e) => setMarketingOverhead(Number(e.target.value))}
                    className="input-field"
                    step="1"
                    min="0"
                  />
                </div>
                
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8', fontSize: '0.9rem' }}>
                    Target Profit Margin (%)
                  </label>
                  <input 
                    type="number"
                    value={profitMargin}
                    onChange={(e) => setProfitMargin(Number(e.target.value))}
                    className="input-field"
                    step="1"
                    min="0"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Results */}
          <div>
            {/* Key Metrics */}
            <div className="highlight-box" style={{ marginBottom: '2rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '0.9rem', color: '#94a3b8', marginBottom: '0.5rem' }}>
                    Total Cost per Unit
                  </div>
                  <div style={{ fontSize: '2.5rem', fontWeight: '700', color: '#3b82f6' }}>
                    ${costs.totalCostPerUnit.toFixed(2)}
                  </div>
                </div>
                
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '0.9rem', color: '#94a3b8', marginBottom: '0.5rem' }}>
                    Target Selling Price
                  </div>
                  <div style={{ fontSize: '2.5rem', fontWeight: '700', color: '#10b981' }}>
                    ${costs.sellingPrice.toFixed(2)}
                  </div>
                </div>
              </div>
            </div>

            {/* Cost Breakdown */}
            <div className="glass-card" style={{ marginBottom: '2rem' }}>
              <div className="section-header">
                <TrendingUp size={24} color="#3b82f6" />
                <h2 style={{ margin: 0, fontSize: '1.5rem' }}>Cost Breakdown (per unit)</h2>
              </div>
              
              <div>
                <div className="cost-breakdown-item">
                  <span style={{ color: '#94a3b8' }}>Material Cost</span>
                  <span style={{ fontWeight: '600' }}>${costs.materialCostPerUnit.toFixed(2)}</span>
                </div>
                
                <div className="cost-breakdown-item">
                  <span style={{ color: '#94a3b8' }}>Labor Cost</span>
                  <span style={{ fontWeight: '600' }}>${costs.laborCostPerUnit.toFixed(2)}</span>
                </div>
                
                <div className="cost-breakdown-item">
                  <span style={{ color: '#94a3b8' }}>Packaging Cost</span>
                  <span style={{ fontWeight: '600' }}>${packagingCostPerUnit.toFixed(2)}</span>
                </div>
                
                <div className="cost-breakdown-item" style={{ paddingTop: '1rem', marginTop: '0.5rem', borderTop: '1px solid rgba(148, 163, 184, 0.2)' }}>
                  <span style={{ fontWeight: '600' }}>Direct Cost</span>
                  <span style={{ fontWeight: '600', color: '#3b82f6' }}>${costs.directCostPerUnit.toFixed(2)}</span>
                </div>
                
                <div className="cost-breakdown-item">
                  <span style={{ color: '#94a3b8' }}>Tooling (amortized)</span>
                  <span style={{ fontWeight: '600' }}>${costs.toolingPerUnit.toFixed(2)}</span>
                </div>
                
                <div className="cost-breakdown-item" style={{ paddingTop: '1rem', marginTop: '0.5rem', borderTop: '1px solid rgba(148, 163, 184, 0.2)' }}>
                  <span style={{ fontWeight: '600' }}>Prime Cost</span>
                  <span style={{ fontWeight: '600', color: '#3b82f6' }}>${costs.primeCostPerUnit.toFixed(2)}</span>
                </div>
                
                <div className="cost-breakdown-item">
                  <span style={{ color: '#94a3b8' }}>Manufacturing Overhead ({manufacturingOverhead}%)</span>
                  <span style={{ fontWeight: '600' }}>${costs.mfgOverheadPerUnit.toFixed(2)}</span>
                </div>
                
                <div className="cost-breakdown-item" style={{ paddingTop: '1rem', marginTop: '0.5rem', borderTop: '1px solid rgba(148, 163, 184, 0.2)' }}>
                  <span style={{ fontWeight: '600' }}>Factory Cost</span>
                  <span style={{ fontWeight: '600', color: '#3b82f6' }}>${costs.factoryCostPerUnit.toFixed(2)}</span>
                </div>
                
                <div className="cost-breakdown-item">
                  <span style={{ color: '#94a3b8' }}>Administrative Overhead ({administrativeOverhead}%)</span>
                  <span style={{ fontWeight: '600' }}>${costs.adminOverheadPerUnit.toFixed(2)}</span>
                </div>
                
                <div className="cost-breakdown-item">
                  <span style={{ color: '#94a3b8' }}>Shipping Cost</span>
                  <span style={{ fontWeight: '600' }}>${shippingCostPerUnit.toFixed(2)}</span>
                </div>
                
                <div className="cost-breakdown-item" style={{ paddingTop: '1rem', marginTop: '0.5rem', borderTop: '1px solid rgba(148, 163, 184, 0.2)' }}>
                  <span style={{ fontWeight: '600' }}>Cost of Goods Sold</span>
                  <span style={{ fontWeight: '600', color: '#3b82f6' }}>${costs.cogsPerUnit.toFixed(2)}</span>
                </div>
                
                <div className="cost-breakdown-item">
                  <span style={{ color: '#94a3b8' }}>Marketing Overhead ({marketingOverhead}%)</span>
                  <span style={{ fontWeight: '600' }}>${costs.marketingOverheadPerUnit.toFixed(2)}</span>
                </div>
                
                <div className="cost-breakdown-item" style={{ 
                  paddingTop: '1rem', 
                  marginTop: '0.5rem', 
                  borderTop: '2px solid rgba(148, 163, 184, 0.3)',
                  fontSize: '1.1rem'
                }}>
                  <span style={{ fontWeight: '700' }}>Total Cost per Unit</span>
                  <span style={{ fontWeight: '700', color: '#f59e0b' }}>${costs.totalCostPerUnit.toFixed(2)}</span>
                </div>
                
                <div className="cost-breakdown-item" style={{ fontSize: '1.1rem' }}>
                  <span style={{ fontWeight: '700' }}>Profit per Unit ({profitMargin}%)</span>
                  <span style={{ fontWeight: '700', color: '#10b981' }}>${costs.profitPerUnit.toFixed(2)}</span>
                </div>
                
                <div className="cost-breakdown-item" style={{ 
                  paddingTop: '1rem',
                  paddingBottom: 0,
                  marginTop: '0.5rem', 
                  borderTop: '2px solid rgba(59, 130, 246, 0.4)',
                  fontSize: '1.2rem'
                }}>
                  <span style={{ fontWeight: '700' }}>Selling Price</span>
                  <span style={{ fontWeight: '700', color: '#10b981' }}>${costs.sellingPrice.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Batch Summary */}
            <div className="glass-card">
              <div className="section-header">
                <Package size={24} color="#3b82f6" />
                <h2 style={{ margin: 0, fontSize: '1.5rem' }}>Batch Summary ({quantity.toLocaleString()} units)</h2>
              </div>
              
              <div style={{ display: 'grid', gap: '1rem' }}>
                <div style={{ 
                  padding: '1rem', 
                  background: 'rgba(59, 130, 246, 0.1)',
                  borderRadius: '8px',
                  display: 'flex',
                  justifyContent: 'space-between'
                }}>
                  <span style={{ color: '#94a3b8' }}>Total Revenue</span>
                  <span style={{ fontSize: '1.3rem', fontWeight: '700', color: '#10b981' }}>
                    ${costs.totalRevenue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                  </span>
                </div>
                
                <div style={{ 
                  padding: '1rem', 
                  background: 'rgba(59, 130, 246, 0.1)',
                  borderRadius: '8px',
                  display: 'flex',
                  justifyContent: 'space-between'
                }}>
                  <span style={{ color: '#94a3b8' }}>Total Cost</span>
                  <span style={{ fontSize: '1.3rem', fontWeight: '700', color: '#f59e0b' }}>
                    ${(costs.totalCostPerUnit * quantity).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                  </span>
                </div>
                
                <div style={{ 
                  padding: '1rem', 
                  background: 'rgba(16, 185, 129, 0.1)',
                  borderRadius: '8px',
                  display: 'flex',
                  justifyContent: 'space-between'
                }}>
                  <span style={{ color: '#94a3b8' }}>Total Profit</span>
                  <span style={{ fontSize: '1.5rem', fontWeight: '700', color: '#10b981' }}>
                    ${costs.totalProfit.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CostEstimatorApp;
