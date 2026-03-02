# Update My Research
Update My Research is a student web project focused on research collaboration.  
The site provides pages for home content, discussion, library search, and support ticket submission.

## Project Goal
This project demonstrates a front-end workflow using:
- HTML for page structure
- CSS for styling and responsive layout
- JavaScript for interactivity and form handling

## Pages
- `landingPage.html` – landing/start page
- `index.html` – home page overview
- `think.html` – discussion board page
- `library.html` – searchable library page
- `support.html` – help desk ticket page
- `login.html` – login/signup page

## Current Features
- **Image slideshow** on the home page (`Next` button rotates images)
- **Discussion board** with:
	- title/message validation
	- input sanitizing
	- create/delete posts
	- localStorage persistence
- **Library search** with keyword filtering (title + description)
- **Help desk form** with:
	- name/email/category/description validation
	- ticket ID generation
	- localStorage persistence
	- success confirmation message
- **Accessible inline form errors** using `aria-invalid`

## Setup / Run Locally
1. Open this folder in VS Code:  
	 `C:\work\SWDV_141\fakeBusiness\main`
2. Open `landingPage.html` in:
	 - VS Code Browser Preview, or
	 - Live Server, or
	 - any modern browser (Chrome, Edge, Firefox)
3. Navigate between pages using the top navigation links.

## Hosted Version
Optional URL:  
https://mitchellbennett94.github.io/UpdateMyResearch/

## File Structure
- `script.js` – all front-end JavaScript logic
- `style.css` – shared styling for all pages
- `images/` – image assets

## Future Improvements
- Add replies and threading on discussion posts
- Expand library content and add filters or favorites
- Connect support form to real email and ticket backend
- Add FAQ and troubleshooting guide
- Add authentication flow for login and support actions
