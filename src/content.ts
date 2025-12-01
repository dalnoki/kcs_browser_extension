// need to wait for the elements to be loaded otherwise title and body will be empty
function waitForSelector(selector: string, timeout = 4000): Promise<Element | null> {
  return new Promise(resolve => {
    const start = Date.now();

    const check = () => {
      const el = document.querySelector(selector);
      if (el) return resolve(el);

      // Timeout
      if (Date.now() - start >= timeout) return resolve(null);

      requestAnimationFrame(check);
    };

    check();
  });
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action !== "scrape") return false;

  console.log("Content script: Received scrape message");
  console.log("Document ready state:", document.readyState);

  (async () => {
    // Wait for the elements to exist (Zendesk loads them asynchronously)
    const titleElement = await waitForSelector(".article-title");
    const contentElement = await waitForSelector(".article-content");

    console.log("Title element:", titleElement);
    console.log("Content element:", contentElement);

    if (titleElement) {
      console.log("Title element HTML:", titleElement.innerHTML);
    }
    if (contentElement) {
      console.log(
        "Content element HTML:",
        contentElement.innerHTML?.substring(0, 100)
      );
    }

    const title = titleElement?.innerHTML || "No title element found";
    const content = contentElement?.innerHTML || "No content element found";

    console.log("Final title:", title);
    console.log("Final content length:", content?.length);

    sendResponse({ title, content });
  })();

  return true; // keep message channel open for async
});

export {};
