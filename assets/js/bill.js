// Bill generation functions

// Load bills (populate bill dropdown)
async function loadBills() {
    const snapshot = await db.collection('sales').orderBy('date', 'desc').get();
    const billSelect = document.getElementById('billSaleId');
    billSelect.innerHTML = '<option value="">Select a sale to generate bill</option>';
    
    snapshot.forEach(doc => {
        const sale = doc.data();
        const saleDate = new Date(sale.date.toDate()).toLocaleDateString();
        const option = document.createElement('option');
        option.value = doc.id;
        option.textContent = `${sale.bicycleName} - ${saleDate} - $${sale.totalPrice}`;
        billSelect.appendChild(option);
    });
}

// Generate bill
async function generateBill() {
    const saleId = document.getElementById('billSaleId').value;
    if (!saleId) {
        alert('Please select a sale');
        return;
    }

    try {
        const saleDoc = await db.collection('sales').doc(saleId).get();
        if (!saleDoc.exists) {
            alert('Sale not found');
            return;
        }

        const sale = saleDoc.data();
        const bicycle = bicycles.find(b => b.id === sale.bicycleId);
        const saleDate = new Date(sale.date.toDate());
        
        // Calculate warranty expiry date
        const warrantyExpiry = new Date(saleDate);
        if (bicycle && bicycle.warranty) {
            warrantyExpiry.setMonth(warrantyExpiry.getMonth() + bicycle.warranty);
        }

        const billHTML = `
            <div class="bill-header" style="margin-bottom: 8px;">
                <h2 style="margin: 0; font-size: 18px;">🚴 CycleX INVOICE</h2>
                <p style="margin: 2px 0; font-size: 11px; color: #666;">Professional Sales & Service</p>
            </div>

            <div class="bill-info" style="margin-bottom: 8px; font-size: 12px;">
                <strong>Date:</strong> ${saleDate.toLocaleDateString()} | 
                <strong>Invoice #:</strong> ${sale.saleId}
            </div>

            <hr style="margin: 6px 0; border: 1px solid #ddd;">

            <div class="bill-details">
                <h4 style="margin: 6px 0; font-size: 12px; font-weight: 700;">ITEM DETAILS</h4>
                <table style="width: 100%; border-collapse: collapse; font-size: 11px;">
                    <tr style="background-color: #f0f0f0;">
                        <th style="padding: 4px 6px; text-align: left; border: 1px solid #ddd; font-size: 10px;">Product</th>
                        <th style="padding: 4px 6px; text-align: center; border: 1px solid #ddd; font-size: 10px;">Qty</th>
                        <th style="padding: 4px 6px; text-align: right; border: 1px solid #ddd; font-size: 10px;">Price</th>
                        <th style="padding: 4px 6px; text-align: right; border: 1px solid #ddd; font-size: 10px;">Total</th>
                    </tr>
                    <tr>
                        <td style="padding: 4px 6px; border: 1px solid #ddd;">
                            <strong>${sale.bicycleName}</strong><br>
                            <span style="font-size: 10px; color: #666;">${bicycle?.brand || 'N/A'} • ${bicycle?.model || 'N/A'}</span>
                        </td>
                        <td style="padding: 4px 6px; text-align: center; border: 1px solid #ddd;">${sale.quantity}</td>
                        <td style="padding: 4px 6px; text-align: right; border: 1px solid #ddd;">$${(sale.subtotalPrice / sale.quantity).toFixed(2)}</td>
                        <td style="padding: 4px 6px; text-align: right; border: 1px solid #ddd; font-weight: bold;">$${sale.subtotalPrice.toFixed(2)}</td>
                    </tr>
                </table>
            </div>

            <div class="bill-pricing" style="text-align: right; margin-top: 6px; padding: 8px; background: #f9f9f9; font-size: 11px;">
                <p style="margin: 3px 0;">Subtotal: <strong>$${sale.subtotalPrice.toFixed(2)}</strong></p>
                <p style="margin: 3px 0; color: #ef4444;">Discount (${sale.discount}%): <strong>-$${sale.discountAmount.toFixed(2)}</strong></p>
                <p style="margin: 6px 0 0 0; border-top: 1px solid #ddd; padding-top: 4px; color: #10b981; font-weight: 700; font-size: 13px;">TOTAL: $${sale.totalPrice.toFixed(2)}</p>
            </div>

            <div class="bill-warranty" style="background-color: #f9f9f9; padding: 6px 8px; border-left: 3px solid #2563eb; font-size: 10px; margin-top: 6px;">
                <h5 style="margin: 0 0 3px 0; font-size: 11px;">WARRANTY: ${bicycle?.warranty || 0} months | Covers manufacturing defects only</h5>
                <p style="margin: 0; color: #666; line-height: 1.3;">Keep this invoice for warranty claims. Not valid for wear & tear or accidents.</p>
                </p>
            </div>

            <div class="bill-footer" style="margin-top: 6px; padding-top: 6px; border-top: 1px solid #ddd; text-align: center; color: #666; font-size: 9px;">
                <p style="margin: 2px 0;">Thank you for your purchase!</p>
                <p style="margin: 2px 0; font-size: 8px;">Generated on ${new Date().toLocaleString()}</p>
            </div>
        `;

        document.getElementById('billContent').innerHTML = billHTML;
        document.getElementById('billModal').style.display = 'block';
    } catch (error) {
        console.error('Error generating bill:', error);
        alert('Error generating bill: ' + error.message);
    }
}

// Print bill
function printBill() {
    const billContent = document.getElementById('billContent').innerHTML;
    const printWindow = window.open('', '', 'width=800,height=1000');
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Invoice</title>
            <style>
                * {
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                }
                body {
                    font-family: Arial, sans-serif;
                    padding: 10px;
                    line-height: 1.4;
                }
                .bill-header {
                    text-align: center;
                    margin-bottom: 6px;
                }
                .bill-header h2 {
                    margin: 0;
                    font-size: 16px;
                    font-weight: 700;
                }
                .bill-header p {
                    margin: 1px 0;
                    font-size: 10px;
                    color: #666;
                }
                .bill-info {
                    font-size: 11px;
                    margin-bottom: 6px;
                }
                hr {
                    border: none;
                    border-top: 1px solid #ddd;
                    margin: 4px 0;
                }
                h4 {
                    font-size: 11px;
                    margin: 4px 0 3px 0;
                    font-weight: 700;
                }
                table {
                    width: 100%;
                    border-collapse: collapse;
                    font-size: 10px;
                    margin-bottom: 4px;
                }
                th {
                    background-color: #f0f0f0;
                    padding: 3px 4px;
                    text-align: left;
                    border: 1px solid #ddd;
                    font-size: 9px;
                    font-weight: 700;
                }
                td {
                    padding: 3px 4px;
                    border: 1px solid #ddd;
                }
                .bill-pricing {
                    font-size: 10px;
                    text-align: right;
                    padding: 6px;
                    background: #f9f9f9;
                    margin-bottom: 4px;
                }
                .bill-pricing p {
                    margin: 2px 0;
                }
                .bill-warranty {
                    background-color: #f9f9f9;
                    padding: 5px 6px;
                    border-left: 2px solid #2563eb;
                    font-size: 9px;
                    margin-bottom: 4px;
                }
                .bill-warranty h5 {
                    margin: 0 0 2px 0;
                    font-size: 10px;
                    font-weight: 700;
                }
                .bill-warranty p {
                    margin: 0;
                    line-height: 1.3;
                }
                .bill-footer {
                    text-align: center;
                    font-size: 8px;
                    color: #666;
                    margin-top: 4px;
                    padding-top: 4px;
                    border-top: 1px solid #ddd;
                }
                .bill-footer p {
                    margin: 1px 0;
                }
                @media print {
                    body {
                        padding: 5px;
                        margin: 0;
                    }
                }
            </style>
        </head>
        <body>
            ${billContent}
        </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.print();
}