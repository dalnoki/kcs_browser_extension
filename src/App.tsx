import { useState, useEffect } from 'react'
import './App.css'
import { checkText } from './background'
import { Mosaic } from 'react-loading-indicators'
import ReactMarkdown from 'react-markdown';


function App() {
  const [aiResult, setAiResult] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [isFromCache, setIsFromCache] = useState<boolean>(false);

  useEffect(() => {
    checkCacheOrScrape();
  }, []);

  async function getCurrentTabUrl() {
    let queryOptions = { active: true, lastFocusedWindow: true };
    let [tab] = await chrome.tabs.query(queryOptions);
    return tab?.url;
  }

  async function checkCacheOrScrape() {
    const currentTabUrl = await getCurrentTabUrl();
    
    if (!currentTabUrl) {
      console.log("No current tab URL");
      return;
    }    
    // Check if we have cached data for this URL
    chrome.storage.local.get([currentTabUrl], (result) => {
      if (result[currentTabUrl]) {
    
        setAiResult(result[currentTabUrl]);
        setIsFromCache(true);

      } else {
  
        setIsFromCache(false);
        scrapeContent();

      }
    });
  }

  async function scrapeContent() {
    try {
      console.log("Starting scrape...");
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      const tab = tabs[0];
      
      if (!tab?.id) {
        alert("Error: No active tab found");
        return;
      }
      // Check if it's a page where content scripts can run
      if (tab.url?.startsWith('chrome://') || tab.url?.startsWith('edge://') || 
          tab.url?.startsWith('chrome-extension://')) {
        alert("Cannot scrape this type of page. Please open a regular website.");
        return;
      }

      const response = await chrome.tabs.sendMessage(tab.id, { action: "scrape" });
      
      const scrapedTitle = response?.title || "";
      const scrapedContent = response?.content || "";

      getAiResponse(scrapedTitle, scrapedContent);

    } catch (error) {
      alert(`Scraping error: ${error}`);
    }
  }

  async function getAiResponse(title: string, content: string) {
    setIsLoading(true);
    setAiResult("");
    setCopied(false);
    setIsFromCache(false);
    try {
      // Check the scraped content with AI
      const result = await checkText(title, content);
      setAiResult(result);
      const currentTabUrl = await getCurrentTabUrl();
      
      if (currentTabUrl) {
        const storageData = { [currentTabUrl]: result };
        
        chrome.storage.local.set(storageData, () => {
        });
      } 
    } catch (error) {
      setAiResult(`Error: ${error}`);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCheckAgain() {
    setAiResult("");
    setCopied(false);
    
    // Clear cached data for current URL
    const currentTabUrl = await getCurrentTabUrl();
    if (currentTabUrl) {
      chrome.storage.local.remove([currentTabUrl], () => {
      });
    }
    
    scrapeContent();
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(aiResult);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  }

  return (
    <div className="App">
      <header className="App-header">
        {!isLoading && !aiResult && (
          <p>
          </p>
        )}
  
        {isLoading && (
          <div style={{ 
            padding: '15px', 
            marginTop: '20px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}>
            <Mosaic color="#7553FF" size="medium" text="" textColor="" />
          </div>
        )}
        {aiResult && !isLoading && (
          <>
            {isFromCache && (
              <div style={{
                fontWeight: 'bold',
                fontSize: '12px',
                color: 'white',
                marginTop: '10px',
                padding: '5px 10px',
                backgroundColor: '#50219C',
                borderRadius: '4px',
                display: 'inline-block',
              }}>
                Cached result
              </div>
            )}
            <div style={{ 
              whiteSpace: 'normal', 
              textAlign: 'left', 
              padding: '15px', 
              maxHeight: '400px', 
              overflow: 'auto', 
              borderRadius: '8px',
              marginTop: '20px',
              backgroundColor: 'white',
              color: '#282c34',
              width: '90%'
            }}>
              <ReactMarkdown>{aiResult}</ReactMarkdown>
            </div>
            <div style={{ 
              display: 'flex', 
              gap: '10px', 
              marginTop: '15px',
              justifyContent: 'center'
            }}>
              <button 
                type="button" 
                onClick={handleCopy}
                style={{
                  padding: '8px 16px',
                  backgroundColor: copied ? '#7553FF' : '#50219C',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  marginBottom: '10px'
                }}
              >
                {copied ? '✓ Copied!' : 'Copy Results'}
              </button>
              <button 
                type="button" 
                onClick={handleCheckAgain}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#50219C',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  marginBottom: '10px'
                }}
              >
                Check Again
              </button>
            </div>
          </>
        )}
      </header>
    </div>
  )
}

export default App;
