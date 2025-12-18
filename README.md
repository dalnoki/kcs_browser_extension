## KCS Style Checker Chrome Extension

The KCS Style Checker is a Chrome extension designed to help authors validate Knowledge-Centered Service (KCS) articles against internal styling rules. 
It extracts article content directly from the page you’re viewing, analyzes it, and sends the text to OpenAI’s API for rule-based evaluation. 

https://github.com/user-attachments/assets/9fc66f44-0596-4817-ae3c-875893940b81

## Installation

### 1. Clone repo

```
git clone https://github.com/dalnoki/kcs_browser_extension
cd kcs_browser_extension
```

### 2. Add Your OpenAI API Key

You can get an API key after registering to OpenAI and purchasing a PAYG budget for at least $5. You should be able to generate an API key here:

`https://platform.openai.com/settings/project_id/api-keys`

Then, create a .env file in the project root:

```
VITE_OPENAI_API_KEY=your-api-key-here
```
Never commit your .env file.
The repository includes .gitignore rules to prevent this.

Then, install dependencies:

```
npm install
```

After this, build the project:

```
npm build
```
This step bundles the extension and injects your OpenAI API key into the background worker at build time.

After building, your compiled extension will be in the dist/ folder.

### 3. Load the Extension in Chrome

- Open chrome://extensions/ in Chrome.

- Enable Developer Mode (toggle in top-right).

- Click _Load Unpacked_.

- Select the kcs_browser_extension/dist directory

The extension should now appear in your browser toolbar.

## Using the Extension

1. Navigate to a KCS article.

2. Click the extension icon.

3. Receive detailed rule-based feedback.
