//Object
function ValidatorObject(type,toPass)
{	
	this.type=type;
	this.toPass=toPass;
}

function browserInfo(browserName, browserVersion){
	this.browserName=browserName;
	this.browserVersion=browserVersion;
}

//regex
var regex_mid = /^\d{15}$/;
var regex_mid_mbb_amex = /^\d{10}$/;
var regex_muid = /^\w{3,20}$/;
var regex_buid = /^\w{3,50}$/;
var regex_name = /^[A-Za-z\u0000-\uffff \-.']{3,20}$/;
var regex_muName = /^[A-Za-z \-.\/]{5,20}$/;
var regex_buName = /^[A-Za-z\u0000-\uffff \-.']{3,20}$/;
var regex_businessName = /^[\s\S]{1,25}$/;
var regex_acquirerId = /^[\s\S]{1,11}$/;
var regex_merchantCompanyCode = /^[\s\S]{1,11}$/;
var regex_businessShortName = /^[\s\S]{1,25}$/;
var regex_businessRegistrationNumber = /^[A-Za-z0-9\-\/]{0,30}$/;
var regex_address = /^[A-Za-z0-9 _\-,.&@'\/]{1,50}$/;
var regex_postcode = /^\d{5}$/;
var regex_city = /^[A-Za-z0-9 ]{2,15}$/;
var regex_contact_prefix = /^\d{0,3}$/;
var regex_contact_prefix_mobile = /^\d{3,3}$/;
var regex_contact_body = /^\d{7,8}$/;
var regex_email = /^[A-Za-z0-9_\+-]+(\.[A-Za-z0-9_\+-]+)*@[a-z0-9-]+(\.[a-z0-9-]+)*\.([a-z]{2,4})$/;
var regex_amount = /^\d{1,10}$/;
var regex_DecAmount = /^\d{2,2}$/;
var regex_tenure = /^\d{0,2}$/;
var regex_planCode = /^\d{3}$/;
var regex_accNo = /^[0-9]{0,30}$/;
var regex_mdr = /^([0]|[1-9])(\.[0-9]{0,4})?$/;
var regex_transactionLimit = /^(?=.*?\d)^\$?(([0-9]\d{0,2}(,\d{3})*)|\d+)?(\.\d{1,2})?$/;
var regex_pfgp=/^[0-9]$/;
var regex_password = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&()_+\-=~])[\da-zA-Z!@#$%^&()_+\-=~]{12,20}$/;
var regex_activationCode = /^\d{6}$/;
var regex_rentalPerMonth= /^\d{1,4}(\.\d{1,2}){0,1}$/;
var regex_maxDeviceActivationAllowed= /^[1-9]{1}\d{0,3}$/;
var regex_remark = /^[A-Za-z0-9 _\-.&@'\/]*$/;
var regex_cvmLimit = /^\d{1,10}$/;
var regex_smsMiniContent = /^[A-Za-z0-9 `~!@#$%^&*()\-_=+[{\]}\\|;:'",<.>/?]{0,35}$/;
var regex_hostSwingPriority = /^\d{1,2}$/;

// error msg
var error_prefix = "Please enter valid ";
var error_mid = error_prefix + "MID";
var error_muid = error_prefix + "Mobile User ID";
var error_buid = error_prefix + "User ID";
var error_name = error_prefix + "Name";
var error_partner_prefix = error_prefix + "User ID Prefix";
var error_businessName = error_prefix + "Business Name";
var error_businessShortName = error_prefix + "Business Short Name";
var error_businessRegistrationNumber = error_prefix + "Business Registration Number";
var error_address = error_prefix + "Address";
var error_postcode = error_prefix + "Postcode";
var error_city = error_prefix + "City";
var error_businessContact = error_prefix + "Business Contact";
var error_contact = error_prefix + "Contact";
var error_email = error_prefix + "Email";
var error_amount = error_prefix + "Amount";
var error_desc = "Please enter a short description";
var error_tenure= error_prefix + "Tenure";
var error_planCode = error_prefix + "Plan Code";
var error_dba = error_prefix + "DBA";
var error_acquirerId = error_prefix + "Acquirer Id";
var error_merchantCompanyCode = error_prefix + "Merchant Company Code";
var error_select_planCode = 'Please select a valid Plan Code';
var error_duplicate_planCode = 'Duplicate plan code in form';
var error_account_no = 'Please enter a valid account number';
var error_holder_name = 'Please enter a valid account holder name';
var error_pfgp_value='Please enter a valid PF GP value';
var error_mdr = 'Please enter a valid merchant discount rate';
var error_transactionLimit= error_prefix + "Transaction Limit";
var error_password = "Your password must be 12~20 characters long and include at least one digit, one lowercase letter, one uppercase letter, and one special character from the following set: !@#$%^&*()_+=~";
var error_misMatch = "Your passwords does not match";
var error_activationCode = error_prefix + "Activation Code";
var error_chooseNew = "Please choose a password that you haven't used before";
var error_unit = error_prefix + "Unit";
var error_cvmLimit = error_prefix + "cvm limit";
var error_smsMiniContent = error_prefix + "message for SMS Mini Content";
var error_hostSwingPriority = error_prefix + "priority";

//input checkings, div id for error must be <id+'Error'> format
/**
 * @param id
 * @param regex
 * @param errorMsg
 */
function addInputCheck(id,regex,errorMsg) {
	$(id).on('change',function() {
		// remove leading and trailing spaces
		$(this).val($.trim($(this).val()));
		// get text
		var text = $(this).val();
		// validate
		var invalid = invalidFormat(text, regex);
		if(invalid == true) {
			thisShowError(id + 'Error', errorMsg);
		} else {
			thisHideError(id + 'Error');
		}
		$('#scrollBox').css('height', $('#step1').height());
	});
	
};
// same as above but this one only checks if input not empty
function addOptionalInputCheck(id,regex,errorMsg) {
	$(id).on('change',function() {
		// remove leading and trailing spaces
		$(this).val($.trim($(this).val()));
		// get text
		var text = $(this).val();
		// validate
		var invalid = false;
		if(text.length == 0) {
			invalid == false;
		} else {
			// validate
			invalid = invalidFormat(text, regex);
		}
		if(invalid == true) {
			thisShowError(id + 'Error', errorMsg);
		} else {
			thisHideError(id + 'Error');
		}
		$('#scrollBox').css('height', $('#step1').height());
	});
};
// input checkings II, specify error div
function addInputCheck_2(id,regex,errorDiv,errorMsg) {
	$(id).on('change',function() {
		// remove leading and trailing spaces
		$(this).val($.trim($(this).val()));
		// get text
		var text = $(this).val();
		// validate
		var invalid = invalidFormat(text, regex);
		if(invalid == true) {
			thisShowError(errorDiv, errorMsg);
		} else {
			thisHideError(errorDiv);
		}
		$('#scrollBox').css('height', $('#step1').height());
	});
};
// input checkings III, combined checking
function addInputCheck_3(id,coId,regex,errorDiv,errorMsg) {
	$(id).on('change',function() {
		// remove leading and trailing spaces
		$(this).val($.trim($(this).val()));
		$(coId).val($.trim($(coId).val()));
		// get text
		var text = $(this).val();
		var coText = $(coId).val();
		// check empty
		var textIsEmpty = (text.length == 0);
		var coTextIsEmpty = (coText.length == 0);
		// validate
		var invalidText = invalidFormat(text, regex);
		var invalidCoText = invalidFormat(coText, regex);
		// digest!
		var invalid = false;
		if(textIsEmpty) {
			invalid = invalidCoText;
		} else {
			if(coTextIsEmpty) {
				invalid = invalidText;
			} else {
				invalid = (invalidText || invalidCoText);
			}
		}
		if(invalid == true) {
			thisShowError(errorDiv, errorMsg);
		} else {
			thisHideError(errorDiv);
		}
		$('#scrollBox').css('height', $('#step1').height());
	});
};

// Form validate
function successValidateField(value,pattern,errorDiv,errorMessage){
	if(invalidFormat(value,pattern)){				  
		  thisShowError(errorDiv, errorMessage);
		  return false;
	  }else{
		  thisHideError(errorDiv);
		  return true;
	  }
}

function correctAmountEntered(value,minimumValue,errorDiv,errorMessage){	
	if(value<minimumValue){				  
		  thisShowError(errorDiv, errorMessage);
		  return false;
	  }else{
		  thisHideError(errorDiv);
		  return true;
	  }
}

function notEqualsToEg(value,egText,errorDiv,errorMessage){	
	if(value==egText){
		thisShowError(errorDiv, errorMessage);
		return false;
	}else{
		thisHideError(errorDiv);
		return true;
	}	
}

function thisShowError(thisDiv, errorMessage){		
	$(thisDiv+" span").html(errorMessage);
	$(thisDiv).show();
}

function thisHideError(thisDiv){	

	$(thisDiv).hide();
}

function thisClearError(thisDiv){	
	$(thisDiv+" span").html("");
	$(thisDiv).hide();
}

//

function isNullOrEmpty(value){
	var testVal=/([^\\s])/;	
	return !testVal.test(value);
}

function exceedLength(value, maxLength){
	return !(value.length<=maxLength);
}

function lessThanLength(value, minLength){
	return !(value.length>=minLength);
}

function invalidFormat(value, regexPattern){
	var testVal=regexPattern;
	return !testVal.test(value);
}

function getBrowserInfo()
{		
	var userAgent = navigator.userAgent.toLowerCase();
	var isChrome = /chrome/.test(navigator.userAgent.toLowerCase());
	var isNewerIE=/trident/.test(navigator.userAgent.toLowerCase());// the "new" way of sniffing IE 11...
	var browserName="";
	var browserVersion="";
	var thisBrowserInfo=new browserInfo();
	
	if($.browser.msie)
	{
		userAgent = $.browser.version;
		version = userAgent.substring(0,userAgent.indexOf('.'));
		browserName="Internet Explorer";
		browserVersion=userAgent;
		
	}else
	if(isNewerIE){
		userAgent=userAgent.substring(userAgent.indexOf('rv:')+3);
		version=userAgent.substring(0,userAgent.indexOf('.'));
		browserName="Internet Explorer";
		browserVersion=version;
	}else
	if(isChrome)
	{
		userAgent = userAgent.substring(userAgent.indexOf('chrome/') +7);
		version = userAgent.substring(0,userAgent.indexOf(' '));
		browserName="Google Chrome";
		browserVersion=version;
	}else
	if($.browser.safari)
	{
		userAgent = userAgent.substring(userAgent.indexOf('version/') +8);
		version = userAgent.substring(0,userAgent.indexOf(' '));
		browserName="Safari";
		browserVersion=version;
	}else
	if($.browser.mozilla && navigator.userAgent.toLowerCase().indexOf('firefox') != -1)
	{
		userAgent = userAgent.substring(userAgent.indexOf('firefox/') +8);
		//version = userAgent.substring(0,userAgent.indexOf(' '));
		browserName="Mozilla Firefox";
		browserVersion=$.browser.version;
	}else{
		browserName=navigator.userAgent;
		browserVersion="";
	}
	
	thisBrowserInfo.browserName=browserName;
	thisBrowserInfo.browserVersion=browserVersion;
	return thisBrowserInfo;
}
function successValidateBillingPostDate(div, value, pattern, errorDiv, errorMessage) {
    if (div.is(":checked")) {
        if (invalidFormat(value, pattern)) {
            thisShowError(errorDiv, errorMessage);
            return false;
        } else {
            thisHideError(errorDiv);
            return true;
        }
    } else {
        return true;
    }
}
//input check for retype password
function addInputCheck_4(id,compareId,errorMsg) {
	$(id).on('change',function() {
		// remove leading and trailing spaces
		$(this).val($.trim($(this).val()));
		// get text
		var text = $(this).val();
		var compareText = $(compareId).val();
		// compare
		if(text == compareText) {
			thisHideError(id + 'Error');
		} else {
			thisShowError(id + 'Error', errorMsg);
		}
		$('#scrollBox').css('height', $('#step1').height());
	});
	
}

function notMatchPassword(value,matchValue,errorDiv,errorMessage){	
	if(value==matchValue){
		thisHideError(errorDiv);
		return true;
	}else{
		thisShowError(errorDiv, errorMessage);
		return false;
	}	
}
function addCheckBoxesInputCheck(id, checkboxId, errorMsg) {
    $(id).on('change',function() {
        var invalid = true;
        $.each($("input[id='" + checkboxId + "']:checked"), function() {
            alert('selected items:' + $(this).val());
            invalid = false;
        });

        if (invalid == true) {
            thisShowError(id + 'Error', errorMsg);
        } else {
            thisHideError(id + 'Error');
        }
        $('#scrollBox').css('height', $('#step1').height());
    });
}
function validateCheckBoxesChanged(id, checkboxId, errorMsg) {
    var selected = false
    $.each($("input[name='" + checkboxId + "']:checked"), function() {
        selected = true;
    });
    if (selected) {
        thisHideError(id + 'Error');
        return true;
    } else {
        thisShowError(id + 'Error', errorMsg);
        return false;
    }
}