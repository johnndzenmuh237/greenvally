const PDFDocument = require('pdfkit');

/**
 * Streams a professional payment receipt PDF. Used by
 * api/payments (download-receipt) and the student portal "Download Receipt"
 * button. Returns a Buffer so callers can either stream it directly to an
 * HTTP response or attach it to a notification email later.
 */
function generateReceiptPdf({ school, receiptNumber, student, payment, invoice }) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Header
    doc.fontSize(18).fillColor('#12203D').text(school?.name || 'School', { align: 'left' });
    doc.fontSize(9).fillColor('#5A6478').text(school?.address || '', { align: 'left' });
    doc.text(school?.phone || '', { align: 'left' });
    doc.moveDown();
    doc.fontSize(14).fillColor('#12203D').text('PAYMENT RECEIPT', { align: 'right' });
    doc.fontSize(10).fillColor('#5A6478').text(`Receipt No: ${receiptNumber}`, { align: 'right' });
    doc.text(`Date: ${new Date(payment.paidAt || Date.now()).toLocaleString()}`, { align: 'right' });

    doc.moveDown(2);
    doc.strokeColor('#E2E5EC').moveTo(50, doc.y).lineTo(545, doc.y).stroke();
    doc.moveDown();

    doc.fontSize(11).fillColor('#12203D');
    doc.text(`Student: ${student.firstName} ${student.lastName}`);
    doc.text(`Student ID: ${student.studentId}`);
    doc.text(`Class: ${student.className || ''}`);
    doc.moveDown();

    doc.text(`Invoice Total: ${invoice.totalAmount.toLocaleString()} ${school?.currency || 'FCFA'}`);
    doc.text(`Previous Balance: ${(invoice.totalAmount - invoice.amountPaid + payment.amount).toLocaleString()} ${school?.currency || 'FCFA'}`);
    doc.fillColor('#1E8E5A').text(`Amount Paid (this receipt): ${payment.amount.toLocaleString()} ${school?.currency || 'FCFA'}`);
    doc.fillColor('#12203D').text(`Remaining Balance: ${invoice.balance.toLocaleString()} ${school?.currency || 'FCFA'}`);
    doc.moveDown();

    doc.text(`Payment Method: ${payment.paymentMethod}`);
    doc.text(`Transaction Reference: ${payment.transactionReference}`);
    doc.text(`Status: ${payment.status}`);

    doc.moveDown(3);
    doc.fontSize(9).fillColor('#5A6478').text('This receipt was generated automatically and verified server-side.', { align: 'center' });

    doc.end();
  });
}

module.exports = { generateReceiptPdf };
