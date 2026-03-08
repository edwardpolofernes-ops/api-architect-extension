document.getElementById('generateBtn').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: () => {
      // Get the text content of the page
      const rawText = document.body.innerText;
      try {
        const json = JSON.parse(rawText);
        return { json, size: (new TextEncoder().encode(rawText).length / 1024).toFixed(2) };
      } catch (e) {
        return null; // Not a JSON page
      }
    }
  }, (results) => {
    const data = results[0].result;
    const outputDiv = document.getElementById('output');
    const statsDiv = document.getElementById('stats');

    if (!data) {
      outputDiv.innerText = "Error: Current page does not contain valid JSON.";
      return;
    }

    // Update Stats
    statsDiv.innerText = `Data Weight: ${data.size} KB`;

    // Simple TS Interface Generator Logic
    let tsInterface = "interface GeneratedType {\n";
    for (const key in data.json) {
      const type = typeof data.json[key];
      tsInterface += `  ${key}: ${type};\n`;
    }
    tsInterface += "}";

    outputDiv.innerText = tsInterface;
  });
});