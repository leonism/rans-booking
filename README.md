# Complete Guide & Troubleshooting `Code.gs` Deployment

If you are experiencing deployment issues:

1. **GitHub CI/CD is not updating `Code.gs` in the Google Apps Script console**, or
2. **An error message appears when trying to deploy manually in the Google Apps Script console**,

Here are the main causes and step-by-step solutions:

---

## CAUSES & SOLUTIONS

### Issue 1: Why is `Code.gs` in the Google Script Console Not Updating via GitHub?

GitHub Actions uses Google's official tool called **Clasp** (`@google/clasp`). Code fails to update due to the following 3 reasons:

1. **Google Apps Script API is not enabled in your Google account**:
* Go to: [https://script.google.com/home/usersettings](https://script.google.com/home/usersettings)
* Ensure the **Google Apps Script API** toggle is turned **ON**. (Google turns it off by default).


2. **GitHub Repository Secrets are not set**:
* Open your GitHub repository → **Settings** → **Secrets and variables** → **Actions**.
* There must be two secrets:
* `SCRIPT_ID`: Your Apps Script project ID (from Project Settings in the console).
* `CLASPRC_JSON_SECRET`: The contents of the token JSON file from your computer after running `npx @google/clasp login`.
*(If these secrets are missing, the GitHub workflow will stop and the code in the Google console will not change).*




3. **Your Git Branch is named `master**`:
* We have updated the workflow in `.github/workflows/deploy-apps-script.yml` to automatically support both `main` and `master` branches.



---

### Issue 2: Why Does an Error Appear During Manual Deployment in Google Script Console?

There are 3 common causes when attempting to deploy in the Google console:

1. **Forgetting to Press Save (Ctrl+S / Cmd+S)**:
* If you paste code into the editor but **have not pressed the Save button** (floppy disk icon), Google will try to deploy the old, empty code (`myFunction`), resulting in the error: *"You need to implement doGet() or doPost() before deploying as a web app"*.


2. **Access Permissions (Authorization) Not Granted**:
* Google Apps Script requires permission to write to Spreadsheets, send emails via Gmail, and create schedules in Google Calendar.
* Solution: In the top Apps Script menu bar, select the `testRun` function (or `initialSetup`), then click **Run**.
* Click **Review Permissions** → Select your Google Account → Click **Advanced** → Click **Go to ... (unsafe)** → Click **Allow**.


3. **Standalone Script vs Container-Bound**:
* If you created the project at `script.google.com` (rather than from the Extensions menu inside a Spreadsheet), the `SpreadsheetApp.getActiveSpreadsheet()` command will return `null`.
* **Solution**: In our latest `Code.gs` file, we added a `SPREADSHEET_ID` variable at the top and a `getSpreadsheet()` function. Simply enter your spreadsheet ID if you are using a standalone script.



---

## THE FASTEST 60-SECOND METHOD GUARANTEED 100% TO WORK

Follow these 5 steps to immediately activate the system:

1. **Open Google Spreadsheet**:
* Open [Google Sheets](https://sheets.new) using the Rumah Anak Surga admin Google account.
* Click the **Extensions** menu → **Apps Script**.


2. **Paste the Latest Code**:
* Open the **Admin Portal → Google Sheets & Apps Script** menu in this application (or open the `/google-apps-script/Code.gs` file).
* Click the **"Copy All Code"** button.
* Delete all default contents in the Apps Script editor, then **Paste**.
* Press **Ctrl+S** (or **Cmd+S** on Mac) to **SAVE** the file.


3. **Grant Authorization**:
* In the function dropdown at the top (next to the Debug button), select `testRun`.
* Click **Run**.
* When the permission pop-up appears: Click **Review Permissions** → Select your Google account → Click **Advanced** → Click **Go to Rumah Anak Surga (unsafe)** → Click **Allow**.
* The *Bookings*, *Settings*, and *ActivityLogs* tabs will be created automatically in your Spreadsheet!


4. **Deploy as Web App**:
* Click the blue **Deploy** button in the top right corner → **New deployment**.
* Click the gear icon → Select **Web app**.
* **Description**: `RAnS Booking API`.
* **Execute as**: `Me` (Admin Google Account).
* **Who has access**: `Anyone`.
* Click **Deploy**.


5. **Connect to Application**:
* Copy the **Web App URL** ending in `/exec`.
* Open this application → **Admin Portal** → **Google Sheets & Apps Script** tab.
* Paste the URL into the **Webhook URL** field, then click **Test Connection (Test Ping)** and **Save URL**.



All done! Your public form, confirmation emails, and Google Calendar are now fully connected.
