const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');

// Read the function from index.html
const html = fs.readFileSync('index.html', 'utf8');

// A more robust regex that extracts the entire function based on matching braces
function extractFunction(source, functionName) {
    const startIndex = source.indexOf(`function ${functionName}(`);
    if (startIndex === -1) {
        throw new Error(`Function ${functionName} not found`);
    }

    let braceCount = 0;
    let foundFirstBrace = false;
    let endIndex = startIndex;

    for (let i = startIndex; i < source.length; i++) {
        if (source[i] === '{') {
            braceCount++;
            foundFirstBrace = true;
        } else if (source[i] === '}') {
            braceCount--;
        }

        if (foundFirstBrace && braceCount === 0) {
            endIndex = i;
            break;
        }
    }

    return source.substring(startIndex, endIndex + 1);
}

const funcCode = extractFunction(html, 'dataURLtoBlob');

// Evaluate the function in the current scope
eval(funcCode);

test('dataURLtoBlob converts a base64 text data URL to a Blob', async () => {
    const dataUrl = 'data:text/plain;base64,SGVsbG8gV29ybGQ=';
    const blob = dataURLtoBlob(dataUrl);

    assert.strictEqual(blob.type, 'text/plain');

    // In Node.js, we can check the text content if it's a valid Blob
    const text = await blob.text();
    assert.strictEqual(text, 'Hello World');
});

test('dataURLtoBlob handles image data URLs', () => {
    const dataUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
    const blob = dataURLtoBlob(dataUrl);

    assert.strictEqual(blob.type, 'image/png');
    assert.ok(blob.size > 0);
});
