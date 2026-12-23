# AI Job Matching & Skill-Gap Learning Automation

An AI-powered automation built with **n8n** to discover relevant job opportunities in Israel, compare job requirements with a candidate's CV, identify skill gaps, and generate a personalized weekly learning roadmap.

## Project Overview

Place-IL Quest connects real job-market requirements with practical career development. Instead of manually reviewing multiple job postings, the workflow automates job discovery, CV analysis, skill-gap identification, and learning recommendations.

The current scheduled workflow is configured for **one designated candidate**.

## Technologies & Integrations

- **n8n** – Workflow orchestration and scheduling
- **Google Gemini AI** – Job analysis, CV matching, and learning recommendations
- **SerpApi** – Job discovery through Google Search
- **JavaScript** – Data cleaning, filtering, and validation
- **n8n Data Tables** – Candidate profiles, learning roadmaps, and reports
- **Google Sheets** – Job-matching results
- **SMTP Email** – Personalized weekly reports

## How the Workflow Works

1. **Candidate Registration:** Collects a CV and email address through an n8n form.
2. **Scheduled Execution:** Runs every Monday at 9:00 AM, Israel time.
3. **Job Discovery:** Searches for relevant junior Data Analyst and related positions in Israel.
4. **Data Preparation:** Cleans job data and filters duplicate URLs.
5. **AI Job Analysis:** Extracts skills, qualifications, and experience requirements.
6. **CV Matching:** Compares job requirements against the candidate's profile and evaluates suitability.
7. **Skill-Gap Identification:** Identifies important missing skills based on job-market demand.
8. **Personalized Learning Roadmap:** Recommends learning resources, weekly activities, and practical mini-projects.
9. **Data Storage:** Stores matching results and learning recommendations.
10. **Weekly Reporting:** Generates a personalized email report.

## Reliability & Error Handling

The workflow includes several reliability mechanisms:

- Request throttling to reduce API overload
- Automatic retries for failed AI requests
- Dedicated error-handling paths for Gemini failures
- Validation of AI-generated responses
- Handling of malformed JSON to reduce pipeline failures

These mechanisms improve reliability but do not eliminate external API quota restrictions.

## Workflow File

[View the n8n Workflow JSON](Place-IL-Quest-PUBLIC.json)

The repository contains a sanitized workflow export with account-specific credentials and identifiers removed.

## How to Use

1. Install n8n and import `Place-IL-Quest-PUBLIC.json`.
2. Configure Google Gemini, SerpApi, Google Sheets, and SMTP credentials.
3. Create the required n8n Data Tables and configure their identifiers.
4. Update the designated candidate email and workflow settings.
5. Submit a CV through the registration form.
6. Test the workflow before enabling scheduled execution.

## Testing

The single-candidate workflow completed a controlled end-to-end test, including job analysis, learning roadmap generation, and report preparation.

The test used a separate workflow copy with outbound email delivery and database writes disabled. External API limits may still affect future executions.

## Project Outcome

An automated system that helps job seekers understand market requirements, discover relevant opportunities, and develop practical skills through personalized learning recommendations.


## Reviewer feedback — v2 (December 2026)

The original submission above is preserved. The improved, evidence-validated workflow, Hebrew report and error alert workflow are documented in [Skill Analyzer v2](Skill-Analyzer-v2-README.md).
