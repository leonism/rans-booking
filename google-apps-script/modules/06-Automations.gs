/* ============================ AUTOMATIONS ============================== */

function setupDailyTrigger() {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === "runDailyAutomations") {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }
  ScriptApp.newTrigger("runDailyAutomations")
    .timeBased()
    .everyDays(1)
    .atHour(8)
    .create();
}

function runDailyAutomations() {
  var config = getSystemConfig_();
  var sheet = getBookingSheet_();
  var data = sheet.getDataRange().getValues();
  var now = new Date();
  var reminderHours = Math.max(0, Number(config.reminderLeadHours) || 0);
  var thankYouDelayHours = Math.max(0, Number(config.thankYouDelayHours) || 0);

  for (var i = 1; i < data.length; i++) {
    if (!data[i][0]) continue;
    var booking = rowToBooking_(data[i]);
    var start = parseDateTime_(booking.visitDate, booking.timeSlotStart);
    var end = parseDateTime_(booking.visitDate, booking.timeSlotEnd);

    if (
      config.emailNotificationVisitor &&
      booking.status === "approved" &&
      !booking.reminderSent &&
      !isNaN(start.getTime())
    ) {
      var untilStart = start.getTime() - now.getTime();
      if (untilStart > 0 && untilStart <= reminderHours * 60 * 60 * 1000) {
        try {
          sendTemplateEmail_("visitReminder", booking, config);
          sheet.getRange(i + 1, 16).setValue(true);
        } catch (reminderErr) {
          Logger.log("Reminder warning: " + reminderErr.toString());
        }
      }
    }

    if (
      config.emailNotificationVisitor &&
      (booking.status === "approved" || booking.status === "completed") &&
      !booking.thankYouSent &&
      !isNaN(end.getTime())
    ) {
      if (end.getTime() + thankYouDelayHours * 60 * 60 * 1000 <= now.getTime()) {
        try {
          sendTemplateEmail_("thankYouNote", booking, config);
          sheet.getRange(i + 1, 17).setValue(true);
        } catch (thankYouErr) {
          Logger.log("Thank-you warning: " + thankYouErr.toString());
        }
      }
    }
  }
}

// Backward-compatible helper: reminder emails now use the visitReminder template.
function sendReminderEmail_(booking, config) {
  sendTemplateEmail_("visitReminder", booking, config);
}
