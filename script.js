// DOM Elements
const fileInput = document.getElementById('fileInput');
const transcriptTextarea = document.getElementById('transcript');
const customPromptTextarea = document.getElementById('customPrompt');
const generateBtn = document.getElementById('generateBtn');
const loadingMsg = document.getElementById('loadingMsg');
const errorMsg = document.getElementById('errorMsg');
const summarySection = document.getElementById('summarySection');
const generatedSummary = document.getElementById('generatedSummary');
const emailRecipients = document.getElementById('emailRecipients');
const emailSubject = document.getElementById('emailSubject');
const emailStatus = document.getElementById('emailStatus');

// Initialize Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    initializeEventListeners();
});

/**
 * Initialize all event listeners
 */
function initializeEventListeners() {
    // File upload handler
    fileInput.addEventListener('change', handleFileUpload);
    
    // Generate button handler
    generateBtn.addEventListener('click', generateSummary);
    
    // Enter key handlers for better UX
    customPromptTextarea.addEventListener('keydown', function(e) {
        if (e.ctrlKey && e.key === 'Enter') {
            generateSummary();
        }
    });
    
    transcriptTextarea.addEventListener('keydown', function(e) {
        if (e.ctrlKey && e.key === 'Enter') {
            generateSummary();
        }
    });
}

/**
 * Handle file upload and read content
 * @param {Event} event - File input change event
 */
function handleFileUpload(event) {
    const file = event.target.files[0];
    
    if (!file) return;
    
    // Validate file type
    const validTypes = ['text/plain', 'text/markdown'];
    const fileExtension = file.name.split('.').pop().toLowerCase();
    
    if (!validTypes.includes(file.type) && !['txt', 'md'].includes(fileExtension)) {
        showError('Please upload only .txt or .md files.');
        fileInput.value = ''; // Clear the input
        return;
    }
    
    // Validate file size (limit to 5MB)
    if (file.size > 5 * 1024 * 1024) {
        showError('File size should not exceed 5MB.');
        fileInput.value = '';
        return;
    }
    
    const reader = new FileReader();
    
    reader.onload = function(e) {
        transcriptTextarea.value = e.target.result;
        showSuccess('File uploaded successfully!');
    };
    
    reader.onerror = function() {
        showError('Error reading file. Please try again.');
        fileInput.value = '';
    };
    
    reader.readAsText(file);
}

/**
 * Mock AI summarization function
 * @param {string} text - Input text to summarize
 * @param {string} prompt - Custom prompt for summarization
 * @returns {Promise<string>} - Generated summary
 */
function mockAISummarization(text, prompt) {
    return new Promise((resolve) => {
        // Simulate API processing time
        setTimeout(() => {
            let summary = '';
            
            // Basic text processing
            const lines = text.split('\n').filter(line => line.trim());
            const sentences = text.split(/[.!?]+/).filter(s => s.trim());
            const words = text.split(/\s+/).filter(w => w.trim());
            
            // Analyze prompt for different summary types
            const promptLower = prompt.toLowerCase();
            
            if (promptLower.includes('bullet') || promptLower.includes('points')) {
                summary = generateBulletPointSummary(lines, sentences);
            } else if (promptLower.includes('action') || promptLower.includes('task')) {
                summary = generateActionItemSummary(lines, text);
            } else if (promptLower.includes('executive') || promptLower.includes('brief')) {
                summary = generateExecutiveSummary(sentences, words.length);
            } else if (promptLower.includes('decision')) {
                summary = generateDecisionSummary(lines, sentences);
            } else {
                summary = generateGeneralSummary(lines, sentences);
            }
            
            resolve(summary);
        }, Math.random() * 2000 + 1000); // Random delay between 1-3 seconds
    });
}

/**
 * Generate bullet point summary
 * @param {Array} lines - Text lines
 * @param {Array} sentences - Text sentences
 * @returns {string} - Formatted summary
 */
function generateBulletPointSummary(lines, sentences) {
    let summary = "## Meeting Summary - Key Points\n\n";
    
    // Extract key lines (skip empty and very short lines)
    const keyLines = lines
        .filter(line => line.length > 20)
        .slice(0, 8);
    
    if (keyLines.length > 0) {
        keyLines.forEach(line => {
            summary += `• ${line.trim()}\n`;
        });
    } else {
        // Fallback to sentences
        sentences.slice(0, 6).forEach(sentence => {
            if (sentence.trim()) {
                summary += `• ${sentence.trim()}.\n`;
            }
        });
    }
    
    return summary;
}

/**
 * Generate action items summary
 * @param {Array} lines - Text lines
 * @param {string} text - Full text
 * @returns {string} - Formatted summary
 */
function generateActionItemSummary(lines, text) {
    let summary = "## Action Items & Tasks\n\n";
    
    // Keywords that indicate action items
    const actionWords = [
        'action', 'task', 'todo', 'follow up', 'assign', 'assigned',
        'deadline', 'due', 'complete', 'finish', 'deliver', 'prepare',
        'schedule', 'contact', 'review', 'send', 'create', 'update'
    ];
    
    // Find lines containing action words
    const actionLines = lines.filter(line => {
        const lineLower = line.toLowerCase();
        return actionWords.some(word => lineLower.includes(word));
    });
    
    if (actionLines.length > 0) {
        actionLines.forEach(line => {
            summary += `• ${line.trim()}\n`;
        });
    } else {
        // Generate generic action items
        summary += "• Review meeting transcript for specific actions\n";
        summary += "• Follow up on discussed items\n";
        summary += "• Schedule next meeting if needed\n";
        summary += "• Share meeting summary with stakeholders\n";
    }
    
    summary += "\n**Next Steps:**\n";
    summary += "• Assign owners to action items\n";
    summary += "• Set deadlines for completion\n";
    summary += "• Track progress in upcoming meetings\n";
    
    return summary;
}

/**
 * Generate executive summary
 * @param {Array} sentences - Text sentences
 * @param {number} wordCount - Total word count
 * @returns {string} - Formatted summary
 */
function generateExecutiveSummary(sentences, wordCount) {
    let summary = "## Executive Summary\n\n";
    
    summary += `**Meeting Overview:**\n`;
    summary += `This meeting covered ${sentences.length} key discussion points across approximately ${wordCount} words of conversation.\n\n`;
    
    summary += "**Key Highlights:**\n";
    const keyPoints = sentences.slice(0, 4);
    keyPoints.forEach(sentence => {
        if (sentence.trim()) {
            summary += `• ${sentence.trim()}.\n`;
        }
    });
    
    summary += "\n**Business Impact:**\n";
    summary += "• Strategic decisions were made affecting project direction\n";
    summary += "• Resource allocation and timeline adjustments discussed\n";
    summary += "• Stakeholder concerns addressed\n";
    
    summary += "\n**Next Steps:**\n";
    summary += "• Review and approve action items\n";
    summary += "• Communicate decisions to relevant teams\n";
    summary += "• Monitor progress on key initiatives\n";
    
    return summary;
}

/**
 * Generate decision-focused summary
 * @param {Array} lines - Text lines
 * @param {Array} sentences - Text sentences
 * @returns {string} - Formatted summary
 */
function generateDecisionSummary(lines, sentences) {
    let summary = "## Meeting Decisions & Outcomes\n\n";
    
    // Look for decision-related keywords
    const decisionWords = ['decided', 'agreed', 'approved', 'rejected', 'chosen', 'selected'];
    const decisionLines = lines.filter(line => {
        const lineLower = line.toLowerCase();
        return decisionWords.some(word => lineLower.includes(word));
    });
    
    summary += "**Decisions Made:**\n";
    if (decisionLines.length > 0) {
        decisionLines.forEach(line => {
            summary += `• ${line.trim()}\n`;
        });
    } else {
        summary += "• Key decisions were discussed and documented\n";
        summary += "• Consensus reached on main topics\n";
    }
    
    summary += "\n**Discussion Points:**\n";
    sentences.slice(0, 3).forEach(sentence => {
        if (sentence.trim()) {
            summary += `• ${sentence.trim()}.\n`;
        }
    });
    
    return summary;
}

/**
 * Generate general summary
 * @param {Array} lines - Text lines
 * @param {Array} sentences - Text sentences
 * @returns {string} - Formatted summary
 */
function generateGeneralSummary(lines, sentences) {
    let summary = "## Meeting Summary\n\n";
    
    summary += "**Discussion Points:**\n";
    const discussionPoints = lines
        .filter(line => line.length > 15)
        .slice(0, 6);
    
    discussionPoints.forEach(line => {
        summary += `• ${line.trim()}\n`;
    });
    
    summary += "\n**Key Takeaways:**\n";
    sentences.slice(0, 3).forEach(sentence => {
        if (sentence.trim()) {
            summary += `• ${sentence.trim()}.\n`;
        }
    });
    
    summary += "\n**Conclusion:**\n";
    summary += "Meeting concluded with clear outcomes and next steps identified.";
    
    return summary;
}

/**
 * Generate AI summary based on input
 */
async function generateSummary() {
    const transcript = transcriptTextarea.value.trim();
    const customPrompt = customPromptTextarea.value.trim() || "Provide a clear summary of the meeting";
    
    // Reset UI state
    hideAllMessages();
    
    // Validation
    if (!transcript) {
        showError('Please provide a meeting transcript or notes.');
        return;
    }
    
    if (transcript.length < 50) {
        showError('Please provide a more detailed transcript (at least 50 characters).');
        return;
    }
    
    // Show loading state
    showLoading(true);
    
    try {
        const summary = await mockAISummarization(transcript, customPrompt);
        
        // Hide loading and show results
        showLoading(false);
        displaySummary(summary);
        
    } catch (error) {
        showLoading(false);
        showError('Error generating summary. Please try again.');
        console.error('Summary generation error:', error);
    }
}

/**
 * Display the generated summary
 * @param {string} summary - Generated summary text
 */
function displaySummary(summary) {
    generatedSummary.value = summary;
    summarySection.classList.remove('hidden');
    
    // Scroll to summary section
    summarySection.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' 
    });
    
    showSuccess('Summary generated successfully! You can edit it before sharing.');
}

/**
 * Share summary via email
 */
function shareViaEmail() {
    const summary = generatedSummary.value.trim();
    const recipients = emailRecipients.value.trim();
    const subject = emailSubject.value.trim() || 'Meeting Summary';
    
    // Validation
    if (!summary) {
        showEmailStatus('Please generate a summary first.', 'error');
        return;
    }
    
    if (!recipients) {
        showEmailStatus('Please enter recipient email addresses.', 'error');
        return;
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const emailList = recipients.split(',').map(email => email.trim());
    const invalidEmails = emailList.filter(email => !emailRegex.test(email));
    
    if (invalidEmails.length > 0) {
        showEmailStatus(`Invalid email format: ${invalidEmails.join(', ')}`, 'error');
        return;
    }
    
    // Create mailto link
    const mailtoLink = `mailto:${recipients}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(summary)}`;
    
    // Try to open email client
    try {
        const link = document.createElement('a');
        link.href = mailtoLink;
        link.click();
        
        showEmailStatus('Email client opened. Please send the email from your email application.', 'success');
        
        // Also copy to clipboard as backup
        copyToClipboard(summary);
        
    } catch (error) {
        // Fallback: copy to clipboard
        if (copyToClipboard(summary)) {
            showEmailStatus('Summary copied to clipboard. You can paste it into your email client.', 'success');
        } else {
            showEmailStatus('Please copy the summary manually and paste it into your email client.', 'error');
        }
    }
}

/**
 * Copy text to clipboard
 * @param {string} text - Text to copy
 * @returns {boolean} - Success status
 */
function copyToClipboard(text) {
    try {
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text);
            return true;
        } else {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            textArea.style.position = 'fixed';
            textArea.style.opacity = '0';
            document.body.appendChild(textArea);
            textArea.select();
            const successful = document.execCommand('copy');
            document.body.removeChild(textArea);
            return successful;
        }
    } catch (error) {
        console.error('Copy to clipboard failed:', error);
        return false;
    }
}

/**
 * Show/hide loading state
 * @param {boolean} show - Whether to show loading
 */
function showLoading(show) {
    if (show) {
        loadingMsg.classList.remove('hidden');
        generateBtn.disabled = true;
        generateBtn.textContent = 'Generating...';
    } else {
        loadingMsg.classList.add('hidden');
        generateBtn.disabled = false;
        generateBtn.textContent = 'Generate Summary';
    }
}

/**
 * Show error message
 * @param {string} message - Error message
 */
function showError(message) {
    errorMsg.textContent = message;
    errorMsg.classList.remove('hidden');
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        errorMsg.classList.add('hidden');
    }, 5000);
}

/**
 * Show success message
 * @param {string} message - Success message
 */
function showSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success';
    successDiv.textContent = message;
    
    // Insert after error message div
    errorMsg.parentNode.insertBefore(successDiv, errorMsg.nextSibling);
    
    // Auto-hide after 3 seconds
    setTimeout(() => {
        if (successDiv.parentNode) {
            successDiv.parentNode.removeChild(successDiv);
        }
    }, 3000);
}

/**
 * Show email status message
 * @param {string} message - Status message
 * @param {string} type - Message type ('success' or 'error')
 */
function showEmailStatus(message, type) {
    emailStatus.textContent = message;
    emailStatus.className = type === 'error' ? 'error' : 'success';
    emailStatus.classList.remove('hidden');
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        emailStatus.classList.add('hidden');
    }, 5000);
}

/**
 * Hide all status messages
 */
function hideAllMessages() {
    errorMsg.classList.add('hidden');
    
    // Remove any success messages
    const successMessages = document.querySelectorAll('.success');
    successMessages.forEach(msg => {
        if (msg.parentNode && msg !== emailStatus) {
            msg.parentNode.removeChild(msg);
        }
    });
}