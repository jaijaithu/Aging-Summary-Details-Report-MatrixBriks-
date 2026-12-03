from django.db import models
from django.contrib.auth.models import AbstractUser
from django.core.exceptions import ValidationError
import re
from django.core.validators import MinValueValidator


# Create your models here.


class User(AbstractUser):
    ROLE_CHOICES = [
        ('Company', 'Company'),
        ('Distributor', 'Distributor'),
        ('Staff', 'Staff')
    ]
    first_name = models.CharField(max_length=255, null=True, blank=True)
    last_name = models.CharField(max_length=255, null=True, blank=True)
    email = models.EmailField(null=True)
    username = models.CharField(max_length=100, unique=True,null=True)
    role = models.CharField(max_length=50, choices=ROLE_CHOICES,null=True,blank=True)
    phone_number = models.CharField(max_length=15,null=True)

class PaymentTerms(models.Model):
    payment_term_type = models.CharField(max_length=50, null=True, blank=True)
    payment_term_duration = models.IntegerField(null=True, blank=True)
    days = models.IntegerField(null=True, blank=True)
    
    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['payment_term_type', 'payment_term_duration'], 
                name='unique_payment_term'
            )
        ]


class Distributor(models.Model):
    user = models.OneToOneField(User,on_delete=models.CASCADE,null=True,blank=True)
    payment_term = models.ForeignKey(PaymentTerms,on_delete=models.CASCADE,null=True,blank=True)
    distributor_code = models.CharField(max_length=20,unique=True,blank=True,null=True)
    file = models.FileField(upload_to='distributor_documents/',null=True,blank=True)
    status = models.CharField( max_length=20,default="Pending")
    created_at = models.DateTimeField(auto_now_add=True)


class Company(models.Model):
    user = models.OneToOneField(User,on_delete=models.CASCADE,null=True,blank=True)
    payment_term = models.ForeignKey(PaymentTerms,on_delete=models.CASCADE,null=True,blank=True)
    distributor = models.ForeignKey(Distributor,on_delete=models.CASCADE,null=True,blank=True)
    company_code = models.CharField(max_length=20,unique=True,blank=True,null=True)
    file = models.FileField(upload_to='company_documents/',null=True,blank=True)
    registration_type = models.CharField(max_length=15, null=True,blank=True) 
    legal_name = models.CharField(max_length=255, null=True,blank=True)
    company_name = models.CharField(max_length=255, null=True,blank=True)
    address = models.TextField(null=True,blank=True)
    pincode = models.CharField(max_length=10, null=True,blank=True)
    city = models.CharField(max_length=100, null=True,blank=True)
    state = models.CharField(max_length=100, null=True,blank=True)
    country = models.CharField(max_length=100, null=True,blank=True)
    industry = models.CharField(max_length=255, null=True,blank=True)
    company_type = models.CharField(max_length=255, null=True,blank=True)
    tax_pro = models.BooleanField(default=False)   
    payment_method = models.CharField(max_length=100,null=True,blank=True)
    status = models.CharField( max_length=20,default="Pending")
    created_at = models.DateTimeField(auto_now_add=True)

class CompanyModules(models.Model):
    company = models.ForeignKey(Company,on_delete=models.CASCADE,null=True,blank=True)
    item = models.BooleanField(default=False)
    price_list = models.BooleanField(default=False)
    stock_adjust = models.BooleanField(default=False)
    cash_in_hand = models.BooleanField(default=False)
    offline_banking = models.BooleanField(default=False)
    upi = models.BooleanField(default=False)
    bank_holders = models.BooleanField(default=False)
    cheque = models.BooleanField(default=False)
    loan_account = models.BooleanField(default=False)
    bank_reconciliation = models.BooleanField(default=False)
    customers = models.BooleanField(default=False)
    estimate = models.BooleanField(default=False)
    invoice = models.BooleanField(default=False)
    retainer_invoice = models.BooleanField(default=False)
    delivery_challan = models.BooleanField(default=False)
    credit_note = models.BooleanField(default=False)
    payment_received = models.BooleanField(default=False)
    recurring_invoice = models.BooleanField(default=False)
    sales_order = models.BooleanField(default=False)
    vendors = models.BooleanField(default=False)
    bills = models.BooleanField(default=False)
    recurring_bills = models.BooleanField(default=False)
    purchase_order = models.BooleanField(default=False)
    debit_note = models.BooleanField(default=False)
    expenses = models.BooleanField(default=False)
    payment_made = models.BooleanField(default=False)
    eway_bill = models.BooleanField(default=False)
    chart_of_accounts = models.BooleanField(default=False)
    manual_journal = models.BooleanField(default=False)
    reconcile = models.BooleanField(default=False)
    employee = models.BooleanField(default=False)
    employee_loan = models.BooleanField(default=False)
    holiday = models.BooleanField(default=False)
    attendance = models.BooleanField(default=False)
    salary_details = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Modules for {self.company.company_name}"
    

class Staff(models.Model):
    user = models.OneToOneField(User,on_delete=models.CASCADE,null=True,blank=True)
    company = models.ForeignKey(Company,on_delete=models.CASCADE,null=True,blank=True)
    file = models.FileField(upload_to='staff_documents/',null=True,blank=True)
    status = models.CharField( max_length=20,default="Pending")
    created_at = models.DateTimeField(auto_now_add=True)

class Notification(models.Model):
    user = models.ForeignKey(User,on_delete=models.CASCADE,related_name="notifications",null=True,blank=True)
    message = models.CharField(max_length=255,null=True, blank=True)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.message

class Unit(models.Model):
    company = models.ForeignKey(Company,on_delete=models.CASCADE,null=True,blank=True)
    unit_name = models.CharField(max_length=255, null=True,blank=True)

    def __str__(self):
        return self.unit_name
    
class Items(models.Model):
    company = models.ForeignKey(Company,on_delete=models.CASCADE,null=True,blank=True)
    user = models.ForeignKey(User,on_delete=models.CASCADE,null=True,blank=True)
    unit = models.ForeignKey(Unit,on_delete=models.CASCADE,null=True,blank=True)
    item_name = models.CharField(max_length=255, null=True,blank=True)
    type = models.CharField(max_length=255, null=True,blank=True)
    hsn_code = models.CharField(max_length=255, null=True,blank=True)
    sac_code = models.CharField(max_length=255, null=True,blank=True)
    tax_reference = models.BooleanField(default=False)
    gst_rate = models.CharField(max_length=255, null=True,blank=True)
    igst_rate = models.CharField(max_length=255, null=True,blank=True)
    sales_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    purchase_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    current_stock = models.IntegerField(null=True, blank=True)
    low_stock_limit = models.IntegerField(null=True, blank=True)
    balance_stock = models.IntegerField(null=True, blank=True)
    description =  models.TextField(null=True,blank=True)
    status = models.CharField(max_length=100,null=True, default='Active')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.item_name
    

class ItemHistory(models.Model):
    company = models.ForeignKey(Company,on_delete=models.CASCADE,null=True,blank=True)
    user = models.ForeignKey(User,on_delete=models.CASCADE,null=True,blank=True)
    item = models.ForeignKey(Items,on_delete=models.CASCADE,null=True,blank=True)
    action_choices = [
        ('Created', 'Created'),
        ('Edited', 'Edited'),
    ]
    action = models.CharField(max_length=50, null=True, blank = True, choices=action_choices)
    created_at = models.DateTimeField(auto_now_add=True)
   
class ChartOfAccounts(models.Model):
    STATUS_CHOICES = [
        ("Active", "Active"),
        ("Inactive", "Inactive"),
    ]
    user = models.ForeignKey(User,on_delete=models.CASCADE,
        related_name='chart_of_accounts'
    )
    company = models.ForeignKey(Company,on_delete=models.CASCADE,
        related_name='accounts_company',null=True, blank=True
    )
    account_type = models.CharField(max_length=50)
    name = models.CharField(max_length=255)
    code = models.CharField(max_length=50)
    description = models.TextField(null=True, blank=True)
    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default="Active" 
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.code} - {self.name}"
        
class Vendor(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, null=True, blank=True)
    payment_term = models.ForeignKey(PaymentTerms, on_delete=models.SET_NULL, null=True, blank=True)

    title = models.CharField(max_length=20, null=True, blank=True)
    first_name = models.CharField(max_length=150, null=True, blank=True)
    last_name = models.CharField(max_length=150, null=True, blank=True)
    company_name = models.CharField(max_length=255, null=True, blank=True)

    location = models.CharField(max_length=255, null=True, blank=True)
    email = models.EmailField(null=True, blank=True)
    website = models.CharField(max_length=150,null=True, blank=True)
    phone_number = models.CharField(max_length=15, null=True, blank=True)

    status = models.CharField(max_length=20, default="Active")

    gst_type = models.CharField(max_length=50, null=True, blank=True)
    gst_number = models.CharField(max_length=50, null=True, blank=True)
    pan_number = models.CharField(max_length=50, null=True, blank=True)
    place_of_supply = models.CharField(max_length=100, null=True, blank=True)

    currency = models.CharField(max_length=20, null=True, blank=True)
    opening_balance = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    balance_type = models.CharField(max_length=20, null=True, blank=True)
    balance = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    credit_limit = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)

    billing_street = models.TextField(null=True, blank=True)
    billing_city = models.CharField(max_length=100, null=True, blank=True)
    billing_pin = models.CharField(max_length=10, null=True, blank=True)
    billing_country = models.CharField(max_length=100, null=True, blank=True)
    billing_state = models.CharField(max_length=100, null=True, blank=True)

    shipping_street = models.TextField(null=True, blank=True)
    shipping_city = models.CharField(max_length=100, null=True, blank=True)
    shipping_pin = models.CharField(max_length=10, null=True, blank=True)
    shipping_country = models.CharField(max_length=100, null=True, blank=True)
    shipping_state = models.CharField(max_length=100, null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.first_name} {self.last_name}" if self.first_name else self.company_name
    

class VendorComment(models.Model):
    vendor = models.ForeignKey(Vendor, on_delete=models.CASCADE, related_name="comments")
    comment = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Comment for {self.vendor}"
class VendorHistory(models.Model):
    vendor = models.ForeignKey(Vendor, on_delete=models.CASCADE, related_name="history")
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    action = models.CharField(max_length=255, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.vendor} - {self.action}"
        

class BankAccount(models.Model):
    company = models.ForeignKey(Company, on_delete=models.CASCADE, null=True, blank=True)
    staff = models.ForeignKey(Staff, on_delete=models.CASCADE, null=True, blank=True) 
    STATUS_CHOICES = (
        ('Active', 'Active'),
        ('Inactive', 'Inactive'),
    )
    BALANCE_TYPE_CHOICES = (
        ('Credit', 'Credit'),
        ('Debit', 'Debit'),
    )
    bank_name = models.CharField(max_length=100)
    account_number = models.CharField(max_length=50, unique=True)
    ifsc_code = models.CharField(max_length=20)
    branch_name = models.CharField(max_length=100)

    opening_balance = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True
    )
    opening_balance_type = models.CharField(
        max_length=10,
        choices=BALANCE_TYPE_CHOICES,
        null=True,
        blank=True
    )
    balance = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        blank=True,
        null=True
    )

    date = models.DateField(
        null=True,
        blank=True
    )

    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default='Active'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        # Automatically set balance = opening balance when creating
        if not self.balance:
            self.balance = self.opening_balance
        super().save(*args, **kwargs)

    def _str_(self):
        return f"{self.bank_name} - {self.account_number}"
    
    def clean(self):

    # Bank name validation
        if len(self.bank_name) < 3:
            raise ValidationError("Bank name must be at least 3 characters")

    # IFSC validation
        if not re.match(r'^[A-Z]{4}0[A-Z0-9]{6}$', self.ifsc_code):
            raise ValidationError("Invalid IFSC code")

    # Account number UNIQUE validation (IMPORTANT)
        if BankAccount.objects.exclude(id=self.id).filter(
            account_number=self.account_number
        ).exists():
            raise ValidationError("Account number already exists")
        
class Customer(models.Model):

    SALUTATION_CHOICES = [
        ('Mr', 'Mr.'),
        ('Ms', 'Ms.'),
        ('Mrs', 'Mrs.'),
    ]
    GST_TYPE_CHOICES = [
        ('Registered Business - Regular', 'Registered Business - Regular'),
        ('Registered Business - Composition', 'Registered Business - Composition'),
        ('Unregistered Business', 'Unregistered Business'),
        ('Overseas', 'Overseas'),
        ('Consumer', 'Consumer'),
        ('Special Economic Zone (SEZ)', 'Special Economic Zone (SEZ)'),
        ('Deemed Exports', 'Deemed Exports'),
        ('Tax Deductor', 'Tax Deductor'),
        ('SEZ Developer', 'SEZ Developer'),
    ]
    BALANCE_TYPE_CHOICES = [('Cr', 'Credit'), ('Dr', 'Debit')]
    STATUS_CHOICES = [('Active', 'Active'), ('Inactive', 'Inactive')]

    salutation = models.CharField(max_length=5, choices=SALUTATION_CHOICES, blank=True)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100, blank=True)
    company_name = models.CharField(max_length=200, blank=True)
    location = models.CharField(max_length=100, blank=True)
    place_of_supply = models.CharField(max_length=100)
    gst_type = models.CharField(max_length=50, choices=GST_TYPE_CHOICES)
    gst_number = models.CharField(max_length=15, blank=True, null=True)
    pan_number = models.CharField(max_length=10, blank=True)
    opening_balance = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    balance_type = models.CharField(max_length=2, choices=BALANCE_TYPE_CHOICES, default='Cr')
    credit_limit = models.DecimalField(max_digits=15, decimal_places=2, null=True, blank=True)
    balance = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    payment_term = models.ForeignKey(PaymentTerms, on_delete=models.SET_NULL, null=True)
    email = models.EmailField(max_length=255, unique=True)
    mobile = models.CharField(max_length=15, blank=True)
    website = models.URLField(max_length=200, blank=True)
    billing_street = models.TextField(blank=True)
    billing_city = models.CharField(max_length=100, blank=True)
    billing_state = models.CharField(max_length=100, blank=True)
    billing_pincode = models.CharField(max_length=10, blank=True)
    billing_country = models.CharField(max_length=100, default="India")
    shipping_street = models.TextField(blank=True)
    shipping_city = models.CharField(max_length=100, blank=True)
    shipping_state = models.CharField(max_length=100, blank=True)
    shipping_pincode = models.CharField(max_length=10, blank=True)
    shipping_country = models.CharField(max_length=100, default="India")
    status = models.CharField(max_length=8, choices=STATUS_CHOICES, default='Active')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="customers", null=True, blank=True)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='customers', null=True)

    @property
    def creator_full_name(self):
        if self.user:
            full = f"{self.user.first_name} {self.user.last_name}".strip()
            return full if full else self.user.username
        return "Unknown User"
    
    def __str__(self):
        return f"{self.first_name} {self.last_name} - {self.company_name}"
    
class CustomerHistory(models.Model):

    ACTION_CHOICES = [
        ('Created', 'Created'),
        ('Edited', 'Edited'),
        ('Deleted', 'Deleted')
    ]

    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name='history')
    action = models.CharField(max_length=10, choices=ACTION_CHOICES, default='Created')
    created_at = models.DateTimeField(auto_now_add=True)

class CustomerComment(models.Model):

    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name='comment')
    comment = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

class PriceList(models.Model):
    TYPE_CHOICES = [
        ('Sales', 'Sales'),
        ('Purchase', 'Purchase')
    ]

    TAX_PREFERENCE_CHOICE = [
        ('Markup/Markdown the item rate by percentage' , 'Markup/Markdown the item rate by percentage'),
        ('Enter rate individually for each item' , 'Enter rate individually for each item')
    ]

    PERCENTAGE_CHOICE = [
        ('Markup', 'Markup'),
        ('Markdown', 'Markdown'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    updated_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='updated_price_lists')
    price_name = models.CharField(max_length=255, null=True, blank=True)
    type = models.CharField(max_length=255, choices=TYPE_CHOICES, null=True, blank=True)
    tax_preference = models.CharField(max_length=255, choices=TAX_PREFERENCE_CHOICE, null=True, blank=True)
    description = models.TextField(max_length=255, null=True, blank=True)
    percentage_value = models.CharField(max_length=15, null=True, blank=True)
    percentage_type = models.CharField(max_length=255, choices=PERCENTAGE_CHOICE, null=True, blank=True)
    round_off = models.CharField(max_length=255, null=True, blank=True)
    currency = models.CharField(max_length=255, null=True, blank=True)
    item_data = models.JSONField(null=True, blank=True)
    status = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

class PriceListComment(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    price_list = models.ForeignKey(PriceList, on_delete=models.CASCADE, related_name='comments')
    comment = models.CharField(max_length=256, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

# Employee section 
    
class BloodGroup(models.Model):
    name = models.CharField(max_length=10, unique=True)

    def __str__(self):
        return self.name

class Address(models.Model):
    street = models.CharField(max_length=255, blank=True)
    city = models.CharField(max_length=100, blank=True)
    state = models.CharField(max_length=100, blank=True)
    pin = models.CharField(max_length=10, blank=True)
    country = models.CharField(max_length=100, blank=True)

    def __str__(self):
        return f"{self.street}, {self.city}"
    
class Employee(models.Model):

    TITLE_CHOICES = [
        ("Mr.", "Mr."),
        ("Mrs.", "Mrs."),
        ("Miss.", "Miss."),
        ("Ms.", "Ms."),
    ]

    EMPLOYEE_TYPE_CHOICES = [
        ("Fixed", "Fixed"),
        ("Time based", "Time based"),
        ("Temporary", "Temporary"),
    ]

    YES_NO_CHOICES = [
        ("Yes", "Yes"),
        ("No", "No"),
        ("Unknown", "Unknown"),
    ]

    STATUS_CHOICES = [('Active', 'Active'), ('Inactive', 'Inactive')]

    # BASIC DETAILS
    title = models.CharField(max_length=10, choices=TITLE_CHOICES)
    first_name = models.CharField(max_length=100)
    second_name = models.CharField(max_length=100)
    alias = models.CharField(max_length=100, blank=True)
    location = models.CharField(max_length=150)
    email = models.EmailField()
    employee_number = models.CharField(max_length=50, unique=True)
    mobile_no = models.CharField(max_length=15)
    doj = models.DateField()
    employee_type = models.CharField(max_length=20, choices=EMPLOYEE_TYPE_CHOICES)
    gender = models.CharField(max_length=10)

    # SALARY
    salary_enabled = models.BooleanField(default=False)
    effective_from = models.CharField(max_length=10, null=True,blank=True)
    amount = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    hours = models.DecimalField(max_digits=5, decimal_places=2, null=True, blank=True)
    rate = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)

    # GENERAL
    designation = models.CharField(max_length=100, null=True, blank=True)
    function = models.CharField(max_length=100, null=True, blank=True)
    dob = models.DateField(null=True, blank=True)
    age = models.IntegerField(null=True, blank=True)
    blood_group = models.ForeignKey(BloodGroup, on_delete=models.SET_NULL, null=True, blank=True)
    parent_name = models.CharField(max_length=150, null=True, blank=True)
    spouse_name = models.CharField(max_length=150, null=True, blank=True)
    emergency_no = models.CharField(max_length=15, null=True, blank=True)

    # BANK
    account_details = models.CharField(max_length=10, choices=YES_NO_CHOICES, blank=True)
    account_number = models.CharField(max_length=20, null=True, blank=True)
    ifsc = models.CharField(max_length=20, null=True, blank=True)
    bank_name = models.CharField(max_length=50, null=True, blank=True)
    branch_name = models.CharField(max_length=50, null=True, blank=True)

    tds = models.CharField(max_length=10, choices=[("Yes", "Yes"), ("No", "No")], blank=True)
    tds_type = models.CharField(max_length=20, blank=True)
    tds_value = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)

    pan = models.CharField(max_length=20, null=True, blank=True)
    aadhaar = models.CharField(max_length=20, null=True, blank=True)
    uan = models.CharField(max_length=50, null=True, blank=True)
    pf = models.CharField(max_length=50, null=True, blank=True)
    pr = models.CharField(max_length=50, null=True, blank=True)
    tax_no = models.CharField(max_length=50, null=True, blank=True)
    

    # ADDRESS
    permanent_address = models.OneToOneField(Address,on_delete=models.CASCADE,null=True,blank=True,related_name="permanent_employees")
    temporary_address = models.OneToOneField(Address,on_delete=models.CASCADE,null=True,blank=True,related_name="temporary_employees")

    same_as_permanent = models.BooleanField(default=False)

    agree = models.BooleanField(default=True)

    file = models.FileField(upload_to="employee/files/", null=True, blank=True)
    image = models.ImageField(upload_to="employee/images/", null=True, blank=True)

    status = models.CharField(max_length=8, choices=STATUS_CHOICES, default='Active')

    created_by = models.ForeignKey(User,on_delete=models.SET_NULL,null=True,blank=True,related_name="employees_created")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.first_name} {self.second_name}"
    
class EmployeeComment(models.Model):
    employee = models.ForeignKey(Employee,on_delete=models.CASCADE,related_name='comments')
    text = models.TextField()
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
class EmployeeHistory(models.Model):

    ACTION_CHOICES = [
        ("CREATED", "Created"),
        ("EDITED", "Edited"),
    ]

    employee = models.ForeignKey(Employee, on_delete=models.CASCADE,related_name="audits")
    action = models.CharField(max_length=10, choices=ACTION_CHOICES)
    performed_by = models.ForeignKey(User,on_delete=models.SET_NULL,null=True,blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.employee} - {self.action} - {self.timestamp}"
#End

class StockAdjustmentReason(models.Model):
    company = models.ForeignKey(
        'Company',
        on_delete=models.CASCADE,
        null=True,
        blank=True
    )
    reason = models.CharField(max_length=255)

    def __str__(self):
        return self.reason

class StockAdjustment(models.Model):
    TYPE_CHOICES = (
        ('Quantity Adjustment', 'Quantity Adjustment'),
        ('Value Adjustment', 'Value Adjustment'),
    )

    STATUS_CHOICES = (
        ('draft', 'Draft'),
        ('saved', 'Saved'),
    )

    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    company = models.ForeignKey('Company', on_delete=models.CASCADE, null=True, blank=True)
    reason = models.ForeignKey(
        'StockAdjustmentReason',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )

    type = models.CharField(max_length=20, choices=TYPE_CHOICES, null=True, blank=True)
    reference_number = models.CharField(max_length=20,null=True, blank=True)
    date = models.DateField(null=True, blank=True)
    account = models.CharField(max_length=255, null=True, blank=True)
    description = models.TextField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft')
    file = models.FileField(upload_to='stock_adjustments/', null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.reference_number or 'No Ref'} - {self.get_type_display() or 'No Type'}"
    
class StockAdjustmentItem(models.Model):
    stock_adjustment = models.ForeignKey(
        'StockAdjustment',
        on_delete=models.CASCADE,
        related_name='items'
    )
    company = models.ForeignKey(
        'Company',
        on_delete=models.CASCADE,
        null=True,
        blank=True
    )
    item = models.ForeignKey(
        'Items',
        on_delete=models.CASCADE
    )

    quantity_available = models.FloatField(null=True, blank=True)
    new_quantity = models.FloatField(null=True, blank=True)
    quantity_adjusted = models.FloatField(null=True, blank=True)

    current_value = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    changed_value = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    adjusted_value = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.item} - Adjustment {self.stock_adjustment_id}"
    

class StockAdjustmentComment(models.Model):
    adjustment = models.ForeignKey(StockAdjustment, on_delete=models.CASCADE, related_name="stockcomments")
    comment = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Comment for {self.stock_adjustment}"

class StockAdjustmentHistory(models.Model):
    adjustment = models.ForeignKey(StockAdjustment, on_delete=models.CASCADE, related_name="adjustmenthistory")
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    action = models.CharField(max_length=255, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.vendor} - {self.action}"
        
class PurchaseOrder(models.Model):
    STATUS_CHOICES = [
        ('Draft', 'Draft'),
        ('Save', 'Save'),
    ]

    CONVERSION_CHOICES = [
        ('NONE', 'None'),
        ('PURCHASE_BILL', 'Purchase Bill'),
        ('RECURRING_BILL', 'Recurring Bill'),
    ]

    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='purchase_orders')
    po_number = models.CharField(max_length=50)
    po_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='Draft')
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name='purchase_orders')
    vendor = models.ForeignKey(Vendor, on_delete=models.CASCADE, related_name='purchase_orders')
    payment_term = models.ForeignKey(PaymentTerms, on_delete=models.CASCADE)
    payment_type = models.CharField(max_length=100)
    note = models.TextField(null=True, blank=True)
    upload_file = models.FileField(upload_to='po_files/', null=True, blank=True)
    sub_total = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    gst = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    igst = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    shipping_charge = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    adjustment = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    grand_total = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    paid_amount = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    balance_amount = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)

    is_converted = models.BooleanField(default=False)
    conversion_type = models.CharField(max_length=20,choices=CONVERSION_CHOICES,default='NONE')
    converted_bill_id = models.CharField(max_length=100,null=True,blank=True)

    class Meta:
            unique_together = ('company', 'po_number')
            
    def __str__(self):
        return f"{self.po_number}"

class PurchaseOrderItem(models.Model):
    purchase_order = models.ForeignKey(PurchaseOrder,related_name='items',on_delete=models.CASCADE)
    item = models.ForeignKey(Items,on_delete=models.SET_NULL,null=True,blank=True)
    item_name = models.CharField(max_length=255, blank=True, null=True)
    qty = models.IntegerField(validators=[MinValueValidator(1)])
    hsn_sac = models.CharField(max_length=100)
    price = models.DecimalField(max_digits=15, decimal_places=2)
    tax_percentage = models.DecimalField(max_digits=5, decimal_places=2)
    discount_percentage = models.DecimalField(max_digits=5, decimal_places=2, default=0.00)
    total = models.DecimalField(max_digits=15, decimal_places=2)

    def __str__(self):
        return f"{self.item_name or self.item}"

class PurchaseOrderHistory(models.Model):

    ACTION_CHOICES = [
        ('Created', 'Created'),
        ('Edited', 'Edited')
    ]

    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    purchase_order = models.ForeignKey(PurchaseOrder, on_delete=models.CASCADE, related_name='history')
    action = models.CharField(max_length=10, choices=ACTION_CHOICES, default='Created')
    created_at = models.DateTimeField(auto_now_add=True)

class PurchaseOrderComment(models.Model):

    purchase_order = models.ForeignKey(PurchaseOrder, on_delete=models.CASCADE, related_name='comment')
    comment = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

class CashinHand(models.Model):
    ADJUSTMENT_CHOICES = [
        ('add', 'Add'),
        ('reduce', 'Reduce'),
    ]
    
    Company = models.ForeignKey(Company, on_delete=models.CASCADE, null=True, blank=True)
    date = models.DateField(null=True, blank=True)
    amount = models.FloatField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    adjustment = models.CharField(
        max_length=10, 
        choices=ADJUSTMENT_CHOICES, 
        null=True, 
        blank=True,
        help_text="Select 'add' for positive adjustment, 'reduce' for negative"
    )
    description = models.CharField(max_length=255, null=True, blank=True)
    
    @property
    def signed_amount(self):
        if self.adjustment == 'reduce' and self.amount:
            return -self.amount
        return self.amount or 0.0
    
# Employee loan 
class LoanPaymentTerms(models.Model):
    period = models.CharField(max_length=50, null=True, blank=True)
    duration = models.IntegerField(null=True, blank=True)
    days = models.IntegerField(null=True, blank=True)

class EmployeeLoan(models.Model):
    PAYMENT_MODE_CHOICES = [
        ('cash', 'Cash'),
        ('cheque', 'Cheque'),
        ('upi', 'UPI'),
        ('bank', 'Bank Transfer'),
    ]

    STATUS_CHOICES = [('Active', 'Active'), ('Inactive', 'Inactive')]

    employee = models.ForeignKey('Employee', on_delete=models.CASCADE,related_name='loans')

    loan_amount = models.DecimalField(max_digits=10, decimal_places=2)
    loan_date = models.DateField()
    expiry_date = models.DateField()
    duration = models.ForeignKey('LoanPaymentTerms', on_delete=models.SET_NULL, null=True)

    # Step 1: What type of payment
    payment_mode = models.CharField(
        max_length=10,
        choices=PAYMENT_MODE_CHOICES
    )

    # Step 2: Which bank (ONLY if payment_mode = bank)
    bank_account = models.ForeignKey(
        'BankAccount',
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )

    monthly_type = models.CharField(
        max_length=20,
        choices=[('amount', 'Amount'), ('percentage', 'Percentage')],
        null=True,
        blank=True
    )
    monthly_value = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    note = models.TextField(null=True, blank=True)
    file = models.FileField(upload_to='employee_loans/', null=True, blank=True)

    status = models.CharField(max_length=8, choices=STATUS_CHOICES, default='Active')

    created_by = models.ForeignKey(User,on_delete=models.SET_NULL,null=True,blank=True,related_name="employee_loans_created")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.employee} - {self.loan_amount}"

class EmployeeLoanComment(models.Model):
    loan = models.ForeignKey(EmployeeLoan,on_delete=models.CASCADE,related_name='comments')
    text = models.TextField()
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
class EmployeeLoanHistory(models.Model):
    ACTION_CHOICES = [
        ("CREATED", "Created"),
        ("EDITED", "Edited"),
    ]

    loan = models.ForeignKey(EmployeeLoan, on_delete=models.CASCADE,related_name="audits")
    action = models.CharField(max_length=10, choices=ACTION_CHOICES)
    performed_by = models.ForeignKey(User,on_delete=models.SET_NULL,null=True,blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.employee} - {self.action} - {self.timestamp}"
#End

class PriceListHistory(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    price_list = models.ForeignKey(PriceList, on_delete=models.CASCADE, related_name='history')
    action = models.CharField(max_length=256, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

class Holiday(models.Model):

    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='holidays')
    holiday_name = models.CharField(max_length=50)
    start_date = models.DateField()
    end_date = models.DateField()

    class Meta:
            unique_together = ('company', 'start_date')
            
    def __str__(self):
        return f"{self.holiday_name}"

class HolidayHistory(models.Model):

    ACTION_CHOICES = [
        ('Created', 'Created'),
        ('Edited', 'Edited')
    ]

    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    holiday = models.ForeignKey(Holiday, on_delete=models.CASCADE, related_name='history')
    action = models.CharField(max_length=10, choices=ACTION_CHOICES, default='Created')
    created_at = models.DateTimeField(auto_now_add=True)

class HolidayComment(models.Model):

    holiday = models.ForeignKey(Holiday, on_delete=models.CASCADE, related_name='comment')
    comment = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
class SaleOrder(models.Model):
    STATUS_CHOICES = [
        ('Draft', 'Draft'),
        ('Save', 'Save'),
    ]

    company = models.ForeignKey(Company,on_delete=models.CASCADE,null=True,blank=True)
    user = models.ForeignKey(User,on_delete=models.CASCADE,null=True,blank=True)
    sale_order_number = models.CharField(max_length=50, null=True,blank=True)
    sale_order_date = models.DateField()
    shipment_date = models.DateField(null=True, blank=True)
    customer = models.ForeignKey(Customer,on_delete=models.CASCADE,null=True,blank=True, related_name='sales_orders')
    payment_terms = models.ForeignKey(PaymentTerms,on_delete=models.CASCADE,null=True,blank=True)
    payment_method = models.CharField(max_length=100, null=True, blank=True)
    reference_no = models.IntegerField(null=True, blank=True)
    note = models.TextField(null=True, blank=True)
    attachment= models.FileField(upload_to='saleorder_files/', null=True, blank=True)
    sub_total = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    gst = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    igst = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    shipping_charge = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    adjustment = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    grand_total = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    paid_amount = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    balance_amount = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='Draft')
    created_at = models.DateTimeField(auto_now_add=True, null=True, blank=True)
    converted = models.BooleanField(default=False)
    invoice_number = models.CharField(max_length=50, null=True, blank=True)
    def __str__(self):
            return self.sale_order_number
    

class SaleOrderItem(models.Model):
    sale_order = models.ForeignKey(SaleOrder, related_name='items', on_delete=models.CASCADE,null=True,blank=True)
    item = models.ForeignKey(Items, on_delete=models.CASCADE,null=True,blank=True)
    quantity = models.IntegerField(default=0, null=True,blank=True)
    hsn_sac = models.CharField(max_length=100,null=True,blank=True)
    price = models.DecimalField(max_digits=15, decimal_places=2)
    tax_percentage = models.DecimalField(max_digits=5, decimal_places=2,blank=True)
    discount_percentage = models.DecimalField(max_digits=5, decimal_places=2, default=0.00,blank=True,null=True)
    total = models.DecimalField(max_digits=15, decimal_places=2,null=True,blank=True)


class SaleOrderHistory(models.Model):
    company = models.ForeignKey(Company,on_delete=models.CASCADE,null=True,blank=True)
    user = models.ForeignKey(User,on_delete=models.CASCADE,null=True,blank=True)
    sale_order = models.ForeignKey(SaleOrder,on_delete=models.CASCADE,null=True,blank=True)
    action_choices = [
        ('Created', 'Created'),
        ('Edited', 'Edited'),
    ]
    action = models.CharField(max_length=50, null=True, blank = True, choices=action_choices)
    created_at = models.DateTimeField(auto_now_add=True)

class SaleOrderComment(models.Model):
    company = models.ForeignKey(Company,on_delete=models.CASCADE,null=True,blank=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    sale_order = models.ForeignKey(SaleOrder, on_delete=models.CASCADE, related_name='comments')
    comment = models.CharField(max_length=256, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

class ReceiptNote(models.Model):

    STATUS_CHOICES = [('Saved', 'Saved'), ('Draft', 'Draft')]

    vendor = models.ForeignKey(Vendor, on_delete=models.CASCADE)
    receipt_no = models.CharField(max_length=50)
    ref_no = models.IntegerField()
    date = models.DateField()
    note = models.TextField(blank=True, null=True)
    file = models.FileField(upload_to='receipt_notes/', null=True, blank=True)
    sub_total = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    gst = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    igst = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    shipping = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    adjustment = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    grand_total = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    status = models.CharField(max_length=8, choices=STATUS_CHOICES, default='Saved')
    convert = models.CharField(max_length=50, null=True, blank=True)
    created_by = models.ForeignKey(User,on_delete=models.SET_NULL,null=True,blank=True,related_name="receipt_notes_created")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.receipt_no
        
# purchase billing

class PurchaseBill(models.Model):
    PAYMENT_MODE_CHOICES = [
        ('cash', 'Cash'),
        ('cheque', 'Cheque'),
        ('upi', 'UPI'),
        ('bank', 'Bank Transfer'),
    ]

    STATUS_CHOICES = [('Saved', 'Saved'), ('Draft', 'Draft')]
    
    vendor = models.ForeignKey(Vendor, on_delete=models.CASCADE, related_name='purchase_bills')
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name='purchase_bills')
    bill_no = models.CharField(max_length=50)
    ref_no = models.IntegerField()
    po_number = models.CharField(max_length=50, blank=True, null=True)
    bill_date = models.DateField()
    due_date = models.DateField(null=True, blank=True)
    payment_terms = models.ForeignKey(PaymentTerms, on_delete=models.SET_NULL, null=True)
    payment_mode = models.CharField(max_length=10,choices=PAYMENT_MODE_CHOICES,null=True,blank=True)
    bank_account = models.ForeignKey('BankAccount',on_delete=models.SET_NULL,null=True,blank=True)
    note = models.TextField(blank=True, null=True)
    file = models.FileField(upload_to='purchase_bills/', null=True, blank=True)

    # Calculations
    sub_total = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    gst = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    igst = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    shipping = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    adjustment = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    grand_total = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    paid = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    balance = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    status = models.CharField(max_length=8, choices=STATUS_CHOICES, default='Saved')
    receipt_note = models.ForeignKey(ReceiptNote, on_delete=models.SET_NULL, null=True, blank=True, related_name="receipt_note")
    created_by = models.ForeignKey(User,on_delete=models.SET_NULL,null=True,blank=True,related_name="purchase_bills_created")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.bill_no
    
class PurchaseBillItem(models.Model):
    purchase_bill = models.ForeignKey(PurchaseBill,on_delete=models.CASCADE,related_name="items")
    item = models.ForeignKey(Items,on_delete=models.SET_NULL,null=True,blank=True)
    item_name = models.CharField(max_length=255, null=True, blank=True)
    hsn_sac = models.CharField(max_length=20, null=True, blank=True)
    quantity = models.DecimalField(max_digits=10, decimal_places=2)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    tax = models.DecimalField(max_digits=5, decimal_places=2)
    discount = models.DecimalField(max_digits=5, decimal_places=2)
    total = models.DecimalField(max_digits=12, decimal_places=2)

    def __str__(self):
        return f"{self.purchase_bill.bill_no} - {self.item_name or self.item}"
    
class PurchaseBillComment(models.Model):
    purchase_bill = models.ForeignKey(PurchaseBill,on_delete=models.CASCADE,related_name='comments')
    text = models.TextField()
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
class PurchaseBillHistory(models.Model):
    ACTION_CHOICES = [
        ("CREATED", "Created"),
        ("EDITED", "Edited"),
    ]

    purchase_bill = models.ForeignKey(PurchaseBill, on_delete=models.CASCADE,related_name="audits")
    action = models.CharField(max_length=10, choices=ACTION_CHOICES)
    performed_by = models.ForeignKey(User,on_delete=models.SET_NULL,null=True,blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.purchase_bill} - {self.action} - {self.timestamp}"
#End

class Estimate(models.Model):
    STATUS_CHOICES = (
        ('draft', 'Draft'),
        ('saved', 'Saved'),
    )

    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, null=True, blank=True)
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, null=True, blank=True, related_name='estimates')
    estimate_number = models.CharField(max_length=20, null=True, blank=True)
    reference_number = models.CharField(max_length=20, null=True, blank=True)
    date = models.DateField(null=True, blank=True)
    payment_term = models.ForeignKey(PaymentTerms, on_delete=models.SET_NULL, null=True, blank=True)
    expected_shipment_date = models.DateField(null=True, blank=True)
    payment_type = models.CharField(max_length=20, null=True, blank=True)
    notes = models.TextField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft')
    file = models.FileField(upload_to='stock_adjustments/', null=True, blank=True)
    balance = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    sub_total = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    grand_total = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    shipping_charge = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    adjustment = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    gst_value = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    igst_value = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    convert = models.CharField(max_length=100,blank=True,null=True)
    
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
    def __str__(self):
        return self.estimate_number or "No Est"

class EstimateItem(models.Model):
    estimate = models.ForeignKey(
        'Estimate',
        on_delete=models.CASCADE,
        related_name='estimateitems'
    )
    company = models.ForeignKey(
        'Company',
        on_delete=models.CASCADE,
        null=True,
        blank=True
    )
    item = models.ForeignKey('Items', on_delete=models.CASCADE)

    hsnsac = models.CharField(max_length=20, null=True, blank=True)
    quantity = models.IntegerField(null=True, blank=True)
    price = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    tax = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    discount = models.IntegerField(null=True, blank=True)
    total = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.item} - Estimate {self.estimate_id}"
        
class EstimateComment(models.Model):
    estimate = models.ForeignKey(
        Estimate,
        on_delete=models.CASCADE,
        related_name="estimatecomments"
    )
    comment = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Comment for Estimate {self.estimate_id}"

class EstimateHistory(models.Model):
    estimate = models.ForeignKey(
        Estimate,
        on_delete=models.CASCADE,
        related_name="estimatehistory"
    )
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    action = models.CharField(max_length=255, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user} - {self.action}"
        
class RetainerInvoice(models.Model):
    STATUS_CHOICES = [
        ("Draft", "Draft"),
        ("Save", "Save"),
    ]

    CONVERSION_CHOICES = [
        ("NONE", "None"),
        ("SALES_ORDER", "Sales Order"),
        ("INVOICE", "Invoice"),
        ("RECURRING_INVOICE", "Recurring Invoice"),
    ]

    company = models.ForeignKey(
        Company, on_delete=models.CASCADE, related_name="retail_invoices"
    )
    invoice_number = models.CharField(max_length=50)
    reference_number = models.IntegerField()
    invoice_date = models.DateField()
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default="Draft")
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name="retainer_invoices")
    payment_type = models.CharField(max_length=100)
    note = models.TextField(null=True, blank=True)
    upload_file = models.FileField(upload_to="po_files/", null=True, blank=True)
    sub_total = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    adjustment = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    grand_total = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    paid_amount = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    balance_amount = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)

    is_converted = models.BooleanField(default=False)
    conversion_type = models.CharField(
        max_length=20,
        choices=CONVERSION_CHOICES,
        default="NONE",
        null=True,
        blank=True,
    )
    converted_bill_id = models.CharField(max_length=100, null=True, blank=True)

    class Meta:
        unique_together = (
            ("company", "invoice_number"),
            ("company", "reference_number"),
        )

    def __str__(self):
        return f"{self.invoice_number}"

class RetainerInvoiceItem(models.Model):
    retail_invoice = models.ForeignKey(RetainerInvoice, related_name='items', on_delete=models.CASCADE)
    item = models.ForeignKey(Items, on_delete=models.CASCADE)
    item_name = models.CharField(max_length=255, blank=True, null=True)
    qty = models.IntegerField(validators=[MinValueValidator(1)])
    hsn_sac = models.CharField(max_length=100)
    price = models.DecimalField(max_digits=15, decimal_places=2)
    discount_percentage = models.DecimalField(max_digits=5, decimal_places=2, default=0.00)
    total = models.DecimalField(max_digits=15, decimal_places=2)

    def __str__(self):
        return f"{self.item_name}"

class RetainerInvoiceHistory(models.Model):

    ACTION_CHOICES = [
        ('Created', 'Created'),
        ('Edited', 'Edited')
    ]

    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    retail_invoice = models.ForeignKey(RetainerInvoice, on_delete=models.CASCADE, related_name='history')
    action = models.CharField(max_length=10, choices=ACTION_CHOICES, default='Created')
    created_at = models.DateTimeField(auto_now_add=True)

class RetainerInvoiceComment(models.Model):

    retail_invoice = models.ForeignKey(RetainerInvoice, on_delete=models.CASCADE, related_name='comment')
    comment = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
class Invoice(models.Model):
    GST_TYPE = [
        ('Registered Business - Regular', 'Registered Business - Regular'),
        ('Registered Business - Composition', 'Registered Business - Composition'),
        ('Unregistered Business', 'Unregistered Business'),
        ('Overseas', 'Overseas'),
        ('Consumer', 'Consumer'),
        ('Special Economic Zone (SEZ)', 'Special Economic Zone (SEZ)'),
        ('Deemed Exports', 'Deemed Exports'),
        ('Tax Deductor', 'Tax Deductor'),
        ('SEZ Developer', 'SEZ Developer'),
    ]

    INVOICE_STATUS = [
        ('Draft', 'Draft'),
        ('Saved', 'Saved'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, null=True, blank=True)
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, null=True, blank=True, related_name='invoices')
    email = models.EmailField(max_length=255, null=True, blank=True)
    place_of_supply = models.CharField(max_length=100, null=True, blank=True)
    gst_type = models.CharField(max_length=50, choices=GST_TYPE, null=True, blank=True)
    gst_number = models.CharField(max_length=15, null=True, blank=True)
    billing_address = models.CharField(max_length=255, null=True, blank=True)
    invoice_date = models.DateTimeField(auto_now_add=True)
    payment_terms = models.ForeignKey(PaymentTerms, on_delete=models.CASCADE, null=True, blank=True)
    exp_ship_date = models.DateTimeField(null=True, blank=True)
    reference_number = models.PositiveIntegerField(null=True, blank=True)
    invoice_number = models.CharField(max_length=255, blank=True, null=True)
    order_number = models.CharField(max_length=255, blank=True, null=True)
    payment_methods = models.CharField(max_length=255, blank=True, null=True)
    items = models.JSONField(blank=True, null=True)
    note = models.TextField(null=True, blank=True)
    file = models.FileField(upload_to='invoice_documents/',null=True,blank=True)
    sub_total = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    grand_total = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    gst = models.DecimalField(max_digits=10, decimal_places=2, default=0, null=True,blank=True)
    igst = models.DecimalField(max_digits=10, decimal_places=2, default=0, null=True,blank=True)
    csgt = models.DecimalField(max_digits=10, decimal_places=2, default=0, null=True, blank=True)
    sgst = models.DecimalField(max_digits=10, decimal_places=2, default=0, null=True, blank=True)
    shipping_charge = models.DecimalField(max_digits=10, decimal_places=2, default=0, null=True, blank=True)
    adjustment = models.DecimalField(max_digits=10, decimal_places=2, default=0, null=True, blank=True)
    adv_paid = models.DecimalField(max_digits=10, decimal_places=2, default=0, null=True, blank=True)
    balance = models.DecimalField(max_digits=10, decimal_places=2, default=0, null=True, blank=True)
    status = models.CharField(max_length=255, choices=INVOICE_STATUS, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, null=True, blank=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['company','reference_number'],
                name='uniq_ref_per_company'
            ),
            models.UniqueConstraint(
                fields=['company','invoice_number'],
                name='uniq_invoice_per_company'
            ),
            models.UniqueConstraint(
                fields=['company','order_number'],
                name='uniq_order_per_company'
            ),
        ]

class InvoiceComment(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    invoice_list = models.ForeignKey(Invoice, on_delete=models.CASCADE, related_name='comments')
    comment = models.CharField(max_length=256, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

class InvoiceHistory(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    invoice_list = models.ForeignKey(Invoice, on_delete=models.CASCADE, null=True, blank=True)
    action = models.CharField(max_length=256, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

class BankHolder(models.Model):
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name="created_bank_holders")
    updated_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name="updated_bank_holders")
    full_name = models.CharField(max_length=150)
    phone = models.CharField(max_length=15)
    email = models.EmailField()
    alliance = models.CharField(max_length=100, blank=True, null=True)
    bank_account = models.ForeignKey(BankAccount,on_delete=models.CASCADE,  related_name='holders' )
    ifsc_code = models.CharField(max_length=20)
    account_number = models.CharField(max_length=50)
    branch_name = models.CharField(max_length=100)
    swift_code = models.CharField(max_length=20, blank=True, null=True)
    PRINT_CHOICES = ( ('Yes', 'Yes'),  ('No', 'No') )
    checkbook_range = models.CharField(max_length=50,choices=PRINT_CHOICES, default='No')
    enable_check_printing = models.CharField(max_length=10, choices=PRINT_CHOICES, default='No')
    set_check_printing = models.CharField(max_length=10, choices=PRINT_CHOICES, default='No')
    mailing_name = models.CharField(max_length=150)
    address = models.TextField()
    country = models.CharField(max_length=100)
    state = models.CharField(max_length=100,null=True, blank=True)
    pincode = models.CharField(max_length=10)
    pan_number = models.CharField(max_length=20)
    REGISTRATION_TYPE = (
        ('Regular', 'Regular'),
        ('Composition', 'Composition'),
        ("Consumer", "Consumer"),
        ('Unregistered', 'Unregistered'),
    )
    registration_type = models.CharField(max_length=20, choices=REGISTRATION_TYPE)
    gst_number = models.CharField(max_length=20, unique=True, null=True, blank=True)
    HOLDER_DETAILS_CHOICES = (   ('Yes', 'yes'),   ('No', 'No'))
    holder_details = models.CharField(max_length=20, choices=HOLDER_DETAILS_CHOICES)
    date = models.DateField()
    TRANSACTION_TYPE = (('Credit', 'Credit'), ('Debit', 'Debit'))
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    transaction_type = models.CharField(max_length=10, choices=TRANSACTION_TYPE)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.full_name} - {self.bank_account.bank_name}"

class ExpenseAccount(models.Model):
    
    ACCOUNT_TYPE_CHOICES = [
        ('expense', 'Expense'),
        ('cogs', 'Cost of Goods'),
        ('other_expense', 'Other Expense'),
    ]

    account_type = models.CharField(
        max_length=20,
        choices=ACCOUNT_TYPE_CHOICES
    )

    account_name = models.CharField(
        max_length=255
    )

    account_code = models.CharField(
        max_length=50,
        unique=True
    )

    description = models.TextField(
        blank=True,
        null=True
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, null=True, blank=True)


    def __str__(self):
        return f"{self.account_name} ({self.account_code})"


class Expense(models.Model):

    GST_RATE_CHOICES = [
    (0, 'GST 0%'),
    (3, 'GST 3%'),
    (5, 'GST 5%'),
    (12, 'GST 12%'),
    (18, 'GST 18%'),
    (28, 'GST 28%'),
    ]
    EXPENSE_TYPE_CHOICES = [
        ('goods', 'Goods'),
        ('service', 'Service'),
    ]

    DR_CR_CHOICES = [
        ('debit', 'Debit'),
        ('credit', 'Credit'),
    ]

    PAYMENT_TYPE_CHOICES = [
        ('cash', 'Cash'),
        ('cheque', 'Cheque'),
        ('upi', 'UPI'),
    ]
    STATUS_CHOICES = [
        ('save', 'Save'),
        ('draft', 'Draft'),
    ]
    customer = models.ForeignKey(
        Customer,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="expenses"
    )

    vendor = models.ForeignKey(
        Vendor,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="expenses"
    )

    expense_account = models.ForeignKey(
        ExpenseAccount,
        on_delete=models.CASCADE,
        related_name="expenses"
    )

    expense_date = models.DateField()

    expense_type = models.CharField(
        max_length=10,
        choices=EXPENSE_TYPE_CHOICES
    )

    hsn = models.CharField(max_length=20, blank=True, null=True)
    sac = models.CharField(max_length=20, blank=True, null=True)

    # expense_no = models.CharField(max_length=50, unique=True)
    expense_no = models.CharField(max_length=50)
    reference_number = models.CharField(max_length=50, blank=True, null=True)

    tax_rate = models.IntegerField(
    choices=GST_RATE_CHOICES,
    default=0
    )
    amount = models.DecimalField(max_digits=15, decimal_places=2)

    dr_cr = models.CharField(
        max_length=10,
        choices=DR_CR_CHOICES
    )

    payment_type = models.CharField(
        max_length=10,
        choices=PAYMENT_TYPE_CHOICES
    )

    file = models.FileField(
        upload_to="expenses/files/",
        null=True,
        blank=True
    )
    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default='draft'
    )
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, null=True, blank=True)

    def __str__(self):
        return f"{self.expense_no} - {self.amount}"
 
class ExpenseHistory(models.Model):
    expense = models.ForeignKey(Expense, on_delete=models.CASCADE, related_name="history")
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)

    action = models.CharField(max_length=50)  # Created / Updated
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.expense.expense_no} - {self.action}"

class ExpenseComment(models.Model):
    expense = models.ForeignKey(Expense, on_delete=models.CASCADE, related_name="comments")
    comment = models.TextField()
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.comment
        
class BankHolderHistory(models.Model):
    bank_holder = models.ForeignKey(BankHolder, on_delete=models.CASCADE, related_name="history_entries")
    edited_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name="bank_holder_history_entries")
    edited_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-edited_at", "-id"]

    def __str__(self):
        return f"History for {self.bank_holder.full_name} at {self.edited_at}"
        
class RepeatDuration(models.Model):
    repeat_duration_type = models.CharField(max_length=50, null=True, blank=True)
    repeat_duration_period = models.IntegerField(null=True, blank=True)
    days = models.IntegerField(null=True, blank=True)
    
class RecurringBills(models.Model):
    GST_TYPE = [
        ('Registered Business - Regular', 'Registered Business - Regular'),
        ('Registered Business - Composition', 'Registered Business - Composition'),
        ('Unregistered Business', 'Unregistered Business'),
        ('Overseas', 'Overseas'),
        ('Consumer', 'Consumer'),
        ('Special Economic Zone (SEZ)', 'Special Economic Zone (SEZ)'),
        ('Deemed Exports', 'Deemed Exports'),
        ('Tax Deductor', 'Tax Deductor'),
        ('SEZ Developer', 'SEZ Developer'),
    ]

    RECURRING_BILL_STATUS = [
        ('Draft', 'Draft'),
        ('Saved', 'Saved'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, null=True, blank=True)
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, null=True, blank=True, related_name='recurring_bills')
    vendor = models.ForeignKey(Vendor, on_delete=models.CASCADE, null=True, blank=True, related_name='recurring_bills')
    email = models.EmailField(max_length=255, null=True, blank=True)
    vendor_email = models.EmailField(max_length=255, null=True, blank=True)
    place_of_supply = models.CharField(max_length=100, null=True, blank=True)
    vendor_place_of_supply = models.CharField(max_length=100, null=True, blank=True)
    gst_type = models.CharField(max_length=50, choices=GST_TYPE, null=True, blank=True)
    vendor_gst_type = models.CharField(max_length=50, choices=GST_TYPE, null=True, blank=True)
    gst_number = models.CharField(max_length=15, null=True, blank=True)
    vendor_gst_number = models.CharField(max_length=15, null=True, blank=True)
    billing_address = models.CharField(max_length=255, null=True, blank=True)
    vendor_billing_address = models.CharField(max_length=255, null=True, blank=True)
    recurring_bill_date = models.DateTimeField(null=True, blank=True)
    exp_ship_date = models.DateTimeField(null=True, blank=True)
    payment_terms = models.ForeignKey(PaymentTerms, on_delete=models.CASCADE, null=True, blank=True)
    recurring_bill_number = models.CharField(max_length=255, null=True, blank=True)
    reference_number = models.CharField(max_length=255, null=True, blank=True)
    order_number = models.CharField(max_length=255, null=True, blank=True)
    payment_methods = models.CharField(max_length=255, null=True, blank=True)
    profile_name = models.CharField(max_length=255, null=True, blank=True)
    repeat_duration = models.ForeignKey(RepeatDuration, on_delete=models.CASCADE, null=True, blank=True)
    note = models.TextField(null=True, blank=True)
    file = models.FileField(upload_to='recurring_bill_documents/', null=True, blank=True)
    items = models.JSONField(null=True, blank=True)
    sub_total = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    grand_total = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    gst = models.DecimalField(max_digits=10, decimal_places=2, default=0, null=True,blank=True)
    igst = models.DecimalField(max_digits=10, decimal_places=2, default=0, null=True,blank=True)
    shipping_charge = models.DecimalField(max_digits=10, decimal_places=2, default=0, null=True, blank=True)
    adjustment = models.DecimalField(max_digits=10, decimal_places=2, default=0, null=True, blank=True)
    adv_paid = models.DecimalField(max_digits=10, decimal_places=2, default=0, null=True, blank=True)
    balance = models.DecimalField(max_digits=10, decimal_places=2, default=0, null=True, blank=True)
    status = models.CharField(max_length=255, choices=RECURRING_BILL_STATUS, null=True, blank=True)
    receipt_note = models.ForeignKey(ReceiptNote, on_delete=models.SET_NULL, null=True, blank=True, related_name="rec_receipt_note")
    created_at = models.DateTimeField(auto_now_add=True, null=True, blank=True)

class RecurringBillsComment(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    recurring_bills = models.ForeignKey(RecurringBills, on_delete=models.CASCADE, related_name='comments')
    comment = models.CharField(max_length=256, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

class RecurringBillsHistory(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    recurring_bills = models.ForeignKey(RecurringBills, on_delete=models.CASCADE, null=True, blank=True)
    action = models.CharField(max_length=256, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
class TransportMode(models.Model):

    TRANSPORT_TYPE_CHOICES = [
        ('road', 'Road'),
        ('rail', 'Rail'),
        ('air', 'Air cargo'),
         ('water', 'Water'),
    ]

    name = models.CharField(max_length=100)  
    transport_type = models.CharField(max_length=20, choices=TRANSPORT_TYPE_CHOICES)
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, null=True, blank=True)

    def __str__(self):
        return f"{self.name} ({self.transport_type})"
 
class EwayBill(models.Model):

    DOCUMENT_TYPE_CHOICES = [
        ('invoice', 'Invoice'),
        ('credit_note', 'Credit Note'),
        ('delivery_challan', 'Delivery Challan'),
    ]

    TRANSACTION_SUBTYPE_CHOICES = [
        ('supply', 'Supply'),
        ('export', 'Export'),
        ('skd_ckd', 'SKD/CKD'),
    ]

    TRANSACTION_TYPE_CHOICES = [
        ('goods', 'Goods'),
        ('services', 'Services'),
    ]

    STATUS_CHOICES = [
        ('save', 'Save'),
        ('draft', 'Draft'),
    ]

    company = models.ForeignKey("Company", on_delete=models.CASCADE)
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    customer = models.ForeignKey("Customer", on_delete=models.SET_NULL, null=True)

    document_type = models.CharField(max_length=50, choices=DOCUMENT_TYPE_CHOICES)
    transaction_subtype = models.CharField(max_length=50, choices=TRANSACTION_SUBTYPE_CHOICES)

    ewaybill_no = models.CharField(max_length=50)
    reference_number = models.CharField(max_length=50, blank=True)

    date = models.DateField()

    transaction_type = models.CharField(max_length=20, choices=TRANSACTION_TYPE_CHOICES)

    hsn_number = models.CharField(max_length=20, blank=True, null=True)
    sac_number = models.CharField(max_length=20, blank=True, null=True)

    is_bill_address_enabled = models.BooleanField(default=False)
    bill_address = models.TextField(blank=True, null=True)
    bill_name = models.CharField(max_length=255, null=True, blank=True)
    bill_phone = models.CharField(max_length=15, null=True, blank=True)
    bill_email = models.EmailField(null=True, blank=True)

    terms_conditions = models.TextField(blank=True, null=True)

    transport_mode = models.ForeignKey(TransportMode,on_delete=models.SET_NULL,null=True,blank=True)
    distance_km = models.FloatField(null=True, blank=True)
    vehicle_number = models.CharField(max_length=20, blank=True, null=True)

    sub_total = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    gst = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    # sgst = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    igst = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    tax_amount = models.DecimalField(max_digits=15, decimal_places=2, default=0)

    shipping_charge = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    adjustment = models.DecimalField(max_digits=15, decimal_places=2, default=0)

    total = models.DecimalField(max_digits=15, decimal_places=2, default=0)

    customer_note = models.TextField(blank=True, null=True)
    terms_conditions = models.TextField(blank=True, null=True)

    file = models.FileField(upload_to="ewaybill/files/", blank=True, null=True)
    status = models.CharField(max_length=10,choices=STATUS_CHOICES,default='draft')
    created_at = models.DateTimeField(auto_now_add=True)

class EwayBillItem(models.Model):

    TAX_CHOICES = [
        (0, '0%'),
        (3, '3%'),
        (5, '5%'),
        (12, '12%'),
        (18, '18%'),
        (28, '28%'),
    ]

    ewaybill = models.ForeignKey(EwayBill, on_delete=models.CASCADE, related_name="items")
    item = models.ForeignKey("Items", on_delete=models.SET_NULL, null=True)

    hsn = models.CharField(max_length=50, blank=True, null=True)

    quantity = models.FloatField()
    rate = models.DecimalField(max_digits=10, decimal_places=2)

    discount = models.DecimalField(max_digits=10, decimal_places=2, default=0)

    tax = models.IntegerField(choices=TAX_CHOICES, default=0)

    amount = models.DecimalField(max_digits=15, decimal_places=2, default=0)


class EwayHistory(models.Model):
    ewaybill = models.ForeignKey(EwayBill, on_delete=models.CASCADE, related_name="history")
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)

    action = models.CharField(max_length=50) 
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.ewaybill.ewaybill_no} - {self.action}"
 
class EwayComment(models.Model):
    ewaybill = models.ForeignKey(EwayBill, on_delete=models.CASCADE, related_name="comments")
    comment = models.TextField()
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.comment
        
class DebitNote(models.Model):
    STATUS_CHOICES = [
        ('Draft', 'Draft'),
        ('Save', 'Save'),
    ]

    company = models.ForeignKey(Company,on_delete=models.CASCADE,null=True,blank=True)
    user = models.ForeignKey(User,on_delete=models.CASCADE,null=True,blank=True)
    debitnote_number = models.CharField(max_length=50, null=True,blank=True)
    debitnote_date = models.DateField()
    vendor = models.ForeignKey(Vendor,on_delete=models.CASCADE,null=True,blank=True, related_name='debit_notes')
    payment_method = models.CharField(max_length=100, null=True, blank=True)
    bill_type = models.CharField(max_length=100, null=True, blank=True)
    bill_number = models.CharField(max_length=100, null=True, blank=True)
    reference_no = models.IntegerField(null=True, blank=True)
    note = models.TextField(null=True, blank=True)
    attachment= models.FileField(upload_to='debitnote_files/', null=True, blank=True)
    sub_total = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    gst = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    igst = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    shipping_charge = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    adjustment = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    grand_total = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    paid_amount = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    balance_amount = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='Draft')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
            return self.debitnote_number
    

class DebitNoteItem(models.Model):
    debitnote = models.ForeignKey(DebitNote, related_name='debitnote', on_delete=models.CASCADE,null=True,blank=True)
    item = models.ForeignKey(Items, on_delete=models.CASCADE,null=True,blank=True)
    quantity = models.IntegerField(default=0, null=True,blank=True)
    hsn_sac = models.CharField(max_length=100,null=True,blank=True)
    price = models.DecimalField(max_digits=15, decimal_places=2)
    tax_percentage = models.DecimalField(max_digits=5, decimal_places=2,blank=True)
    discount_percentage = models.DecimalField(max_digits=5, decimal_places=2, default=0.00,blank=True,null=True)
    total = models.DecimalField(max_digits=15, decimal_places=2,null=True,blank=True)

class DebitNoteHistory(models.Model):
    company = models.ForeignKey(Company,on_delete=models.CASCADE,null=True,blank=True)
    user = models.ForeignKey(User,on_delete=models.CASCADE,null=True,blank=True)
    debitnote = models.ForeignKey(DebitNote,on_delete=models.CASCADE,null=True,blank=True)
    action_choices = [
        ('Created', 'Created'),
        ('Edited', 'Edited'),
    ]
    action = models.CharField(max_length=50, null=True, blank = True, choices=action_choices)
    created_at = models.DateTimeField(auto_now_add=True)

class DebitNoteComment(models.Model):
    company = models.ForeignKey(Company,on_delete=models.CASCADE,null=True,blank=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    debitnote = models.ForeignKey(DebitNote, on_delete=models.CASCADE, related_name='comments')
    comment = models.CharField(max_length=256, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

# receipt note 


    
class ReceiptNoteItem(models.Model):
    receipt_note = models.ForeignKey(ReceiptNote,on_delete=models.CASCADE,related_name="items")
    item = models.ForeignKey(Items, on_delete=models.CASCADE)
    hsn_sac = models.CharField(max_length=20, null=True, blank=True)
    quantity = models.DecimalField(max_digits=10, decimal_places=2)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    tax = models.DecimalField(max_digits=5, decimal_places=2)
    discount = models.DecimalField(max_digits=5, decimal_places=2)
    total = models.DecimalField(max_digits=12, decimal_places=2)

    def __str__(self):
        return f"{self.receipt_note.receipt_no} - {self.item}"
    
class ReceiptNoteComment(models.Model):
    receipt_note = models.ForeignKey(ReceiptNote,on_delete=models.CASCADE,related_name='comments')
    text = models.TextField()
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
class ReceiptNoteHistory(models.Model):
    ACTION_CHOICES = [
        ("CREATED", "Created"),
        ("EDITED", "Edited"),
    ]

    receipt_note = models.ForeignKey(ReceiptNote, on_delete=models.CASCADE,related_name="audits")
    action = models.CharField(max_length=10, choices=ACTION_CHOICES)
    performed_by = models.ForeignKey(User,on_delete=models.SET_NULL,null=True,blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.receipt_note} - {self.action} - {self.timestamp}"
#End

class Employeeleave(models.Model):
    ACTION_CHOICES = [
        ("CREATED", "Created"),
        ("EDITED", "Edited"),
    ]

    emp_id = models.ForeignKey(
        Employee,
        on_delete=models.CASCADE,   
        null=True,
        blank=True
    )
    start_date = models.DateField(auto_now=False,default="",null=True,blank=True)
    end_date = models.DateField(auto_now=False,default="",null=True,blank=True)
    leave_reason = models.TextField(default="",null=True,blank=True)
    no_of_days = models.IntegerField(default=0)
    leave_applied_date = models.DateField(auto_now=False,null=True)


    def save(self, *args, **kwargs):
        if self.start_date and self.end_date:
            self.no_of_days = (self.end_date - self.start_date).days + 1
        super().save(*args, **kwargs)


class EmployeeLeaveHistory(models.Model):

    ACTION_CHOICES = [
        ("CREATED", "Created"),
        ("EDITED", "Edited"),
    ]

    leave = models.ForeignKey(Employeeleave,on_delete=models.CASCADE,related_name="histories")
    action = models.CharField(max_length=10, choices=ACTION_CHOICES)
    performed_by = models.ForeignKey(User,on_delete=models.SET_NULL,null=True,blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)


class EmployeeLeaveComment(models.Model):
    leave = models.ForeignKey(Employeeleave,on_delete=models.CASCADE,related_name='comments')
    text = models.TextField()
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

class EmployeeSalary(models.Model):
    STATUS_CHOICES = [
        ("save", "save"),
        ("draft", "draft"),
    ]

    emp_id = models.ForeignKey(Employee,on_delete=models.CASCADE,null=True,blank=True)
    date = models.DateField(null=True,blank=True)
    month = models.CharField(max_length=20,null=True,blank=True)
    year = models.IntegerField(null=True,blank=True)
    basic_salary = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    casual_leave = models.IntegerField(null=True, blank=True)
    hra = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    c_allowance = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    bonus = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    o_allowance = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    cuttings = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    total_amount = models.DecimalField(max_digits=15, decimal_places=2, null=True, blank=True)
    description = models.TextField(null=True,blank=True)
    status = models.CharField(max_length=10,choices=STATUS_CHOICES,default='draft')

    def __str__(self):
        return f"{self.emp_id}"

class EmployeeSalaryHistory(models.Model):

    ACTION_CHOICES = [
        ("CREATED", "Created"),
        ("EDITED", "Edited"),
    ]

    salary = models.ForeignKey(EmployeeSalary,on_delete=models.CASCADE,related_name="histories")
    action = models.CharField(max_length=10, choices=ACTION_CHOICES)
    performed_by = models.ForeignKey(User,on_delete=models.SET_NULL,null=True,blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)


class EmployeeSalaryComment(models.Model):
    salary = models.ForeignKey(EmployeeSalary,on_delete=models.CASCADE,related_name='comments')
    text = models.TextField()
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

from django.contrib.auth import get_user_model
User = get_user_model()

class ManualJournal(models.Model):
    CURRENCY_CHOICES = [
        ('INR', 'INR - Indian Rupee'),
        ('USD', 'USD - US Dollar'),
        ('EUR', 'EUR - Euro'),
        ('GBP', 'GBP - British Pound'),
    ]
    STATUS_CHOICES = [
        ('saved', 'Saved'),
        ('draft', 'Draft'),
    ]
 
    company      = models.ForeignKey('Company', on_delete=models.CASCADE, related_name='manual_journals')
    journal_no   = models.CharField(max_length=50)
    reference_no = models.PositiveIntegerField()
    date         = models.DateField()
    currency     = models.CharField(max_length=5, choices=CURRENCY_CHOICES, default='INR')
    notes        = models.TextField(blank=True)
    status       = models.CharField(max_length=10, choices=STATUS_CHOICES, default='draft')
    created_by   = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='manual_journals_created')
    created_at   = models.DateTimeField(auto_now_add=True)
    updated_at   = models.DateTimeField(auto_now=True)
 
    class Meta:
        unique_together = [('company', 'journal_no'), ('company', 'reference_no')]
        ordering = ['-created_at']
 
    def __str__(self):
        return f"{self.journal_no} - {self.company}"
 
    @property
    def total_debit(self):
        return sum(line.debit or 0 for line in self.lines.all())
 
    @property
    def total_credit(self):
        return sum(line.credit or 0 for line in self.lines.all())
 
 
class ManualJournalLine(models.Model):
    journal     = models.ForeignKey(ManualJournal, on_delete=models.CASCADE, related_name='lines')
    sl_no       = models.PositiveIntegerField()
 
    account     = models.ForeignKey('ChartOfAccounts', on_delete=models.SET_NULL, null=True, blank=True)
    description = models.TextField(blank=True)
 
    employee    = models.ForeignKey('Employee', on_delete=models.SET_NULL, null=True, blank=True)
    vendor      = models.ForeignKey('Vendor',   on_delete=models.SET_NULL, null=True, blank=True)
    customer    = models.ForeignKey('Customer', on_delete=models.SET_NULL, null=True, blank=True)
 
    debit       = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    credit      = models.DecimalField(max_digits=12, decimal_places=2, default=0)
 
    class Meta:
        ordering = ['sl_no']
 
    def __str__(self):
        return f"Line {self.sl_no} - {self.journal.journal_no}"
 
 
class ManualJournalHistory(models.Model):
    ACTION_CHOICES = [
        ('CREATED', 'Created'),
        ('EDITED',  'Edited'),
        ('DELETED', 'Deleted'),
    ]
    journal      = models.ForeignKey(ManualJournal, on_delete=models.CASCADE, related_name='history')
    action       = models.CharField(max_length=10, choices=ACTION_CHOICES)
    performed_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    timestamp    = models.DateTimeField(auto_now_add=True)
 
    class Meta:
        ordering = ['-timestamp']
 
    def __str__(self):
        return f"{self.journal.journal_no} - {self.action}"
 
 
class ManualJournalComment(models.Model):
    journal    = models.ForeignKey(ManualJournal, on_delete=models.CASCADE, related_name='comments')
    text       = models.TextField()
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
 
    class Meta:
        ordering = ['created_at']
 
    def __str__(self):
        return f"Comment on {self.journal.journal_no}"

class RepeatEntry(models.Model):
    repeat_type = models.CharField(max_length=50, null=True, blank=True)
    repeat_duration = models.IntegerField(null=True, blank=True)
    days = models.IntegerField(null=True, blank=True)


class RecurringInvoice(models.Model):

    STATUS_CHOICES = [("save", "save"), ("draft", "draft")]
    ENTRY_TYPES = [("invoice", "invoice"), ("bill/supply", "bill/supply")]

    PAYMENT_CHOICES = (
        ('cash', 'Cash'),
        ('cheque', 'Cheque'),
        ('upi', 'UPI'),
        ('bank', 'Bank'),
    )

    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, null=True, blank=True, related_name='rec_invoices')
    company = models.ForeignKey(Company, on_delete=models.CASCADE, null=True, blank=True)
    recurring_no = models.CharField(max_length=20, null=True, blank=True)
    reference_no = models.IntegerField(null=True, blank=True)
    profile = models.CharField(max_length=20, null=True, blank=True)
    entry_type = models.CharField(max_length=20, choices=ENTRY_TYPES)
    date = models.DateField(null=True, blank=True)
    payment_term = models.ForeignKey(PaymentTerms, on_delete=models.CASCADE, null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    order_no = models.CharField(max_length=20, null=True, blank=True)
    payment_method = models.CharField(max_length=20, choices=PAYMENT_CHOICES)
    bank_account = models.ForeignKey(BankAccount, on_delete=models.CASCADE, null=True, blank=True)
    repeat = models.ForeignKey(RepeatEntry, on_delete=models.CASCADE, null=True, blank=True)
    file = models.FileField(upload_to="recurring/files/", null=True, blank=True)
    notes = models.TextField(null=True, blank=True)
    sub_total = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    gst = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    igst = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    shipping = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    adjustment = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    grand_total = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    paid_amount = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    balance_amount = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='draft')
    conversionstatus = models.CharField(max_length=100,null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.reference_no:

            last_reference = RecurringInvoice.objects.filter(
                company=self.company
            ).order_by('-reference_no').first()

            if last_reference and last_reference.reference_no:
                self.reference_no = (
                    last_reference.reference_no + 1
                )
            else:
                self.reference_no = 1

        if not self.recurring_no:

            last_invoice = RecurringInvoice.objects.filter(
                company=self.company
            ).order_by('-id').first()

            if last_invoice and last_invoice.recurring_no:
                match = re.match(
                    r'^(.*?)(\d+)$',
                    last_invoice.recurring_no
                )
                if match:
                    prefix = match.group(1)
                    number = int(match.group(2)) + 1
                    self.recurring_no = f"{prefix}{number}"
                else:
                    self.recurring_no = "RN1"

            else:
                self.recurring_no = "RN1"

        super().save(*args, **kwargs)

    def __str__(self):
       return self.recurring_no

class RecurringInvoiceItem(models.Model):

    recurring_invoice = models.ForeignKey(
        RecurringInvoice,
        on_delete=models.CASCADE,
        related_name="items"
    )

    item = models.ForeignKey(
        Items,
        on_delete=models.CASCADE,
        null=True,
        blank=True
    )

    hs = models.CharField(
        max_length=100,
        null=True,
        blank=True
    )

    qty = models.IntegerField(
        null=True,
        blank=True
    )

    price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True
    )

    tax = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True
    )

    discount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True
    )

    total = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True
    )

    def __str__(self):

        return f"{self.recurring_invoice.recurring_no}"
    

class RecurringHistory(models.Model):

    ACTION_CHOICES = [
        ("CREATED", "Created"),
        ("EDITED", "Edited"),
    ]

    recurring = models.ForeignKey(RecurringInvoice,on_delete=models.CASCADE,related_name="histories")
    action = models.CharField(max_length=10, choices=ACTION_CHOICES)
    performed_by = models.ForeignKey(User,on_delete=models.SET_NULL,null=True,blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)


class RecurringComment(models.Model):
    recurring = models.ForeignKey(RecurringInvoice,on_delete=models.CASCADE,related_name='comments')
    text = models.TextField()
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
class CreditNote(models.Model):
    STATUS_CHOICES = [('Saved', 'Saved'), ('Draft', 'Draft')]
    PAYMENT_METHOD_CHOICES = [
        ('cash',   'Cash'),
        ('cheque', 'Cheque'),
        ('upi',    'UPI'),
        ('bank',   'Bank'),
    ]

    company         = models.ForeignKey('Company',  on_delete=models.CASCADE, related_name='credit_notes')
    user            = models.ForeignKey(User,       on_delete=models.SET_NULL, null=True, blank=True, related_name='credit_notes_created')
    customer        = models.ForeignKey('Customer', on_delete=models.SET_NULL, null=True, blank=True, related_name='credit_notes')
    email           = models.EmailField(null=True, blank=True)
    gst_type        = models.CharField(max_length=100, null=True, blank=True)
    gst_number      = models.CharField(max_length=20, null=True, blank=True)
    billing_address = models.TextField(null=True, blank=True)
    place_of_supply = models.CharField(max_length=100, null=True, blank=True)

    credit_note_number = models.CharField(max_length=50)
    reference_number   = models.PositiveIntegerField()
    date               = models.DateField()

    payment_method = models.CharField(max_length=10, choices=PAYMENT_METHOD_CHOICES, null=True, blank=True)
    bank_account   = models.ForeignKey('BankAccount', on_delete=models.SET_NULL, null=True, blank=True)

    # Linked invoice
    invoice_type     = models.CharField(max_length=20, null=True, blank=True)  # 'invoice' or 'recurring'
    invoice          = models.ForeignKey('Invoice',          on_delete=models.SET_NULL, null=True, blank=True)
    recurring_invoice= models.ForeignKey('RecurringInvoice', on_delete=models.SET_NULL, null=True, blank=True)

    notes      = models.TextField(null=True, blank=True)
    file       = models.FileField(upload_to='credit_notes/', null=True, blank=True)

    sub_total       = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    gst             = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    igst            = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    shipping_charge = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    adjustment      = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    grand_total     = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    paid_amount     = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    balance_amount  = models.DecimalField(max_digits=12, decimal_places=2, default=0)

    status     = models.CharField(max_length=10, choices=STATUS_CHOICES, default='Draft')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = [('company', 'credit_note_number'), ('company', 'reference_number')]
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.credit_note_number} - {self.company}"


class CreditNoteItem(models.Model):
    credit_note = models.ForeignKey(CreditNote, on_delete=models.CASCADE, related_name='items')
    sl_no       = models.PositiveIntegerField()
    item        = models.ForeignKey('Items', on_delete=models.SET_NULL, null=True, blank=True)
    hs          = models.CharField(max_length=100, null=True, blank=True)
    qty         = models.DecimalField(max_digits=10, decimal_places=2, default=1)
    price       = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    tax         = models.DecimalField(max_digits=5,  decimal_places=2, default=0)
    discount    = models.DecimalField(max_digits=5,  decimal_places=2, default=0)
    total       = models.DecimalField(max_digits=12, decimal_places=2, default=0)

    class Meta:
        ordering = ['sl_no']

    def __str__(self):
        return f"Item {self.sl_no} - {self.credit_note.credit_note_number}"


class CreditNoteHistory(models.Model):
    ACTION_CHOICES = [
        ('CREATED', 'Created'),
        ('EDITED',  'Edited'),
        ('DELETED', 'Deleted'),
    ]
    credit_note  = models.ForeignKey(CreditNote, on_delete=models.CASCADE, related_name='history')
    action       = models.CharField(max_length=10, choices=ACTION_CHOICES)
    performed_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    timestamp    = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        return f"{self.credit_note.credit_note_number} - {self.action}"


class CreditNoteComment(models.Model):
    credit_note = models.ForeignKey(CreditNote, on_delete=models.CASCADE, related_name='comments')
    text        = models.TextField()
    created_by  = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    created_at  = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return f"Comment on {self.credit_note.credit_note_number}"
        
class RetainingBill(models.Model):
    STATUS_CHOICES = [
        ('Save', 'Save'),
        ('Draft', 'Draft')
    ]
    CONVERSION_CHOICES = [
        ('NONE', 'None'),
        ('PURCHASE_ORDER', 'Purchase Order'),
        ('PURCHASE_BILL', 'Purchase Bill'),
        ('RECURRING_BILL', 'Recurring Bill'),
    ]

    company = models.ForeignKey(Company, on_delete=models.CASCADE, null=True, blank=True)
    customer = models.ForeignKey(Customer, on_delete=models.SET_NULL, null=True, blank=True)
    vendor = models.ForeignKey(Vendor, on_delete=models.SET_NULL, null=True, blank=True)

    retaining_bill_number = models.CharField(max_length=50, null=True, blank=True)
    reference_number = models.IntegerField(null=True, blank=True)
    profile_name = models.CharField(max_length=255, null=True, blank=True)
    payment_terms = models.CharField(max_length=255, null=True, blank=True)
    notes = models.TextField(null=True, blank=True)
    file_upload = models.FileField(upload_to='retaining_bills/', null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Draft')
    date = models.DateField(null=True, blank=True)

    sub_total = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    gst = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    cgst = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    sgst = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    igst = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    shipping_charge = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    adjustment = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    grand_total = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    advance_paid = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    balance_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)

    conversion_type = models.CharField(max_length=20,choices=CONVERSION_CHOICES,default='NONE',null=True,blank=True)
    converted_record_id = models.IntegerField(null=True, blank=True)
    converted_number = models.CharField(max_length=100, null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.retaining_bill_number} - {self.vendor}"


class RetainingBillItem(models.Model):
    bill = models.ForeignKey(RetainingBill, on_delete=models.CASCADE, related_name='items')
    item_name = models.CharField(max_length=255)
    hsn = models.CharField(max_length=100, null=True, blank=True)
    quantity = models.DecimalField(max_digits=10, decimal_places=2, default=1)
    price = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    tax = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    discount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    total = models.DecimalField(max_digits=12, decimal_places=2, default=0)

    def __str__(self):
        return self.item_name


class RetainingBillComment(models.Model):
    bill = models.ForeignKey(RetainingBill, on_delete=models.CASCADE, related_name='comments')
    comment = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)


class RetainingBillHistory(models.Model):
    bill = models.ForeignKey(RetainingBill, on_delete=models.CASCADE, related_name='history')
    action = models.CharField(max_length=50) # 'Created', 'Edited'
    done_by = models.CharField(max_length=255, null=True, blank=True)
    date = models.DateTimeField(auto_now_add=True)
    
class Loan(models.Model):

    STATUS_CHOICES = [('Active', 'Active'), ('Inactive', 'Inactive')]
    company = models.ForeignKey(
        Company,
        on_delete=models.CASCADE,
        null=True,
        blank=True
    )
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)

    holder = models.ForeignKey(
        BankHolder,
        on_delete=models.CASCADE,
        related_name="loans"
    )

    account_number = models.CharField(
        max_length=50
    )

    lender_bank = models.CharField(
        max_length=200
    )
    loan_amount = models.DecimalField(
    max_digits=12,
    decimal_places=2,
    default=0
    )
    date = models.DateField()

    loan_received_in = models.CharField(
        max_length=100
    )

    processing_paid_from = models.CharField(
        max_length=100
    )

    interest_rate = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    processing_fee = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    terms = models.TextField(
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )
    status = models.CharField(max_length=8, choices=STATUS_CHOICES, default='Active')
    def __str__(self):
        return f"{self.holder.full_name} - {self.lender_bank}"

class LoanHistory(models.Model):
    loan = models.ForeignKey(Loan, on_delete=models.CASCADE, related_name="history")
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    action = models.CharField(max_length=50) 
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.loan.id} - {self.action}"

class LoanComment(models.Model):
    loan = models.ForeignKey(
        Loan,
        on_delete=models.CASCADE,
        related_name="comments"
    )

    comment = models.TextField()

    user = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.comment
        
class PaymentMade(models.Model):
    STATUS_CHOICES = [('Saved', 'Saved'), ('Draft', 'Draft')]
    PAYMENT_METHOD_CHOICES = [
        ('cash',   'Cash'),
        ('cheque', 'Cheque'),
        ('upi',    'UPI'),
        ('bank',   'Bank'),
    ]

    company             = models.ForeignKey('Company', on_delete=models.CASCADE, related_name='payment_made')
    user                = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='payment_made_created')
    vendor              = models.ForeignKey('Vendor', on_delete=models.SET_NULL, null=True, blank=True)

    payment_made_number = models.CharField(max_length=50)
    reference_number    = models.PositiveIntegerField()
    date                = models.DateField()
    payment_method      = models.CharField(max_length=20, choices=PAYMENT_METHOD_CHOICES, null=True, blank=True)
    bank_account        = models.ForeignKey('BankAccount', on_delete=models.SET_NULL, null=True, blank=True)

    email               = models.EmailField(null=True, blank=True)
    gst_type            = models.CharField(max_length=100, null=True, blank=True)
    gst_number          = models.CharField(max_length=50, null=True, blank=True)
    place_of_supply     = models.CharField(max_length=100, null=True, blank=True)
    billing_address     = models.TextField(null=True, blank=True)

    notes               = models.TextField(null=True, blank=True)
    file                = models.FileField(upload_to='payment_made/', null=True, blank=True)

    # Summary totals
    total_amount        = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    total_paid_amount   = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    total_balance       = models.DecimalField(max_digits=14, decimal_places=2, default=0)

    status              = models.CharField(max_length=10, choices=STATUS_CHOICES, default='Draft')
    created_at          = models.DateTimeField(auto_now_add=True)
    updated_at          = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = [('company', 'payment_made_number'), ('company', 'reference_number')]
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.payment_made_number} - {self.company}"


class PaymentMadeHistory(models.Model):
    ACTION_CHOICES = [
        ('CREATED', 'Created'),
        ('EDITED',  'Edited'),
        ('DELETED', 'Deleted'),
    ]
    payment_made = models.ForeignKey(PaymentMade, on_delete=models.CASCADE, related_name='history')
    action       = models.CharField(max_length=10, choices=ACTION_CHOICES)
    performed_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    timestamp    = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        return f"{self.payment_made.payment_made_number} - {self.action}"


class PaymentMadeComment(models.Model):
    payment_made = models.ForeignKey(PaymentMade, on_delete=models.CASCADE, related_name='comments')
    text         = models.TextField()
    created_by   = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    created_at   = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return f"Comment on {self.payment_made.payment_made_number}"
        
class PaymentReceived(models.Model):
    STATUS_CHOICES = [
        ('Draft', 'Draft'),
        ('Save', 'Save'),
    ]

    company = models.ForeignKey(Company, on_delete=models.CASCADE, related_name='payment_received')
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, related_name='payment_received')
    prec_date = models.DateField()
    prec_number = models.CharField(max_length=50)
    reference_number = models.IntegerField()
    payment_type = models.CharField(max_length=100)
    total_amount = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    paid_amount = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    balance_amount = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='Draft')

    class Meta:
        unique_together = (
            ('company', 'prec_number'),
            ('company', 'reference_number'),
        )
            
    def __str__(self):
        return f"{self.prec_number}"
    
class PaymentReceivedItem(models.Model):

    TYPE_CHOICES = [
        ('Opening Balance', 'Opening Balance'),
        ('Invoice', 'Invoice'),
        ('Recurring Invoice', 'Recurring Invoice'),
        ('Credit Note', 'Credit Note')
    ]

    payment_received = models.ForeignKey(PaymentReceived, on_delete=models.CASCADE, related_name='items')
    date = models.DateField()
    due_date = models.DateField()
    invoice_type = models.CharField(max_length=50, choices=TYPE_CHOICES, default='Opening Balance')
    invoice_number = models.CharField(max_length=50, null=True, blank=True)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    paid = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    balance = models.DecimalField(max_digits=12, decimal_places=2)
    customer_id = models.IntegerField(null=True, blank=True)
    invoice_id = models.IntegerField(null=True, blank=True)
    recurring_id = models.IntegerField(null=True, blank=True)
    credit_id = models.IntegerField(null=True, blank=True)

    def __str__(self):
        return f"{self.payment_received.prec_number}"

class PaymentReceivedHistory(models.Model):

    ACTION_CHOICES = [
        ('Created', 'Created'),
        ('Edited', 'Edited')
    ]

    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    payment_received = models.ForeignKey(PaymentReceived, on_delete=models.CASCADE, related_name='history')
    action = models.CharField(max_length=10, choices=ACTION_CHOICES, default='Created')
    created_at = models.DateTimeField(auto_now_add=True)

class PaymentReceivedComment(models.Model):

    payment_received = models.ForeignKey(PaymentReceived, on_delete=models.CASCADE, related_name='comment')
    comment = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

class LoanTransaction(models.Model):

    TRANSACTION_TYPES = [
        ("loan_issue", "Loan Issue"),
        ("repayment", "Repayment"),
    ]

    PAYMENT_CHOICES = [
        ('cash', 'Cash'),
        ('cheque', 'Cheque'),
        ('upi', 'UPI'),
        ('bank', 'Bank Transfer'),
    ]

    employee_loan = models.ForeignKey(
        EmployeeLoan,
        on_delete=models.CASCADE,
        related_name="transactions"
    )

    transaction_type = models.CharField(
        max_length=20,
        choices=TRANSACTION_TYPES
    )

    date = models.DateField()

    principal_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    interest_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    total_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    payment_type = models.CharField(
        max_length=10,
        choices=PAYMENT_CHOICES
    )

    bank_account = models.ForeignKey(
        BankAccount,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )

    balance_after = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

class PaymentMadeTransaction(models.Model):
    TYPE_CHOICES = [
        ('opening_balance', 'Opening Balance'),
        ('purchase_bill',   'Purchase Bill'),
        ('recurring_bill',  'Recurring Bill'),
        ('debit_note',      'Debit Note'),
    ]
    payment_made     = models.ForeignKey(PaymentMade, on_delete=models.CASCADE, related_name='linked_transactions')
    transaction_type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    # Store the reference ID of the linked record
    purchase_bill_id    = models.IntegerField(null=True, blank=True)
    recurring_bill_id   = models.IntegerField(null=True, blank=True)
    debit_note_id       = models.IntegerField(null=True, blank=True)
 
    class Meta:
        ordering = ['id']
 
    def __str__(self):
        return f"{self.payment_made.payment_made_number} - {self.transaction_type}"

class DeliveryChallan(models.Model):
    STATUS_CHOICES = (
        ('draft', 'Draft'),
        ('saved', 'Saved'),
    )
    CONVERT_CHOICES = (
        ('retainer invoice', 'retainer invoice'),
        ('invoice', 'invoice'),
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    company = models.ForeignKey(Company, on_delete=models.CASCADE, null=True, blank=True)
    customer = models.ForeignKey(Customer, on_delete=models.CASCADE, null=True, blank=True, related_name="challan")
    challan_number = models.CharField(max_length=20, null=True, blank=True)
    reference_number = models.CharField(max_length=20, null=True, blank=True)
    date = models.DateField(null=True, blank=True)
    notes = models.TextField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft')
    file = models.FileField(upload_to='stock_adjustments/', null=True, blank=True)
    balance = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    sub_total = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    grand_total = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    shipping_charge = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    adjustment = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    gst_value = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    igst_value = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    convert = models.CharField(max_length=20, choices=CONVERT_CHOICES,null=True, blank=True)
    invoice = models.ForeignKey(Invoice, on_delete=models.CASCADE, null=True, blank=True)
    retainer_invoice = models.ForeignKey(RetainerInvoice, on_delete=models.SET_NULL, null=True, blank=True, related_name="challan")

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
    def __str__(self):
        return self.challan_number or "No Challan"

class ChallanItem(models.Model):
    challan = models.ForeignKey(
        'DeliveryChallan',
        on_delete=models.CASCADE,
        related_name='challanitems'
    )
    company = models.ForeignKey(
        'Company',
        on_delete=models.CASCADE,
        null=True,
        blank=True
    )
    item = models.ForeignKey('Items', on_delete=models.CASCADE)
    hsnsac = models.CharField(max_length=20, null=True, blank=True)
    quantity = models.IntegerField(null=True, blank=True)
    price = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    tax = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    discount = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    total = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.item} - Challan {self.challan_id}"
class ChallanComment(models.Model):
    challan = models.ForeignKey(
        DeliveryChallan,
        on_delete=models.CASCADE,
        related_name="challancomments"
    )
    comment = models.TextField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Comment for Challan {self.challan_id}"

class ChallanHistory(models.Model):
    challan = models.ForeignKey(
        DeliveryChallan,
        on_delete=models.CASCADE,
        related_name="challanhistory"
    )
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    action = models.CharField(max_length=255, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user} - {self.action}"
        
class BankTransaction(models.Model):
    TRANSACTION_TYPES = (
        ("Bank to Cash Transfer", "Bank to Cash Transfer"),
        ("Cash to Bank Transfer", "Cash to Bank Transfer"),
        ("Bank to Bank Transfer", "Bank to Bank Transfer"),
        ("Adjust Bank Balance", "Adjust Bank Balance"),
    )
    ADJUST_TYPES = (
        ("Increase", "Increase"),
        ("Reduce", "Reduce"),
    )
    company = models.ForeignKey(Company,on_delete=models.CASCADE,null=True,blank=True)
    user = models.ForeignKey(User,on_delete=models.CASCADE,null=True,blank=True)
    bank = models.ForeignKey(BankAccount,on_delete=models.CASCADE,related_name="transactions",null=True, blank=True)
    transaction_type = models.CharField(max_length=50, choices=TRANSACTION_TYPES,null=True, blank=True)
    adjust_type = models.CharField(max_length=20, choices=ADJUST_TYPES, null=True, blank=True)
    account_name = models.CharField(max_length=200, null=True, blank=True) 
    from_account = models.CharField(max_length=200,null=True, blank=True)
    to_account = models.CharField(max_length=200,null=True, blank=True)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    date = models.DateField()
    description = models.TextField(null=True,blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
class BankReconciliation(models.Model):
    STATUS_CHOICES  = [('Active','Active'),('Inactive','Inactive')]
    BALANCE_CHOICES = [('Credit','Credit'),('Debit','Debit')]
    GST_TYPE_CHOICES = [
        ('Registered Business - Regular','Registered Business - Regular'),
        ('Registered Business - Composition', 'Registered Business - Composition'),
        ('Unregistered Business','Unregistered Business'),
        ('Overseas','Overseas'),
        ('Consumer','Consumer'),
        ('Special Economic Zone (SEZ)','Special Economic Zone (SEZ)'),
        ('Deemed Exports','Deemed Exports'),
        ('Tax Deductor','Tax Deductor'),
        ('SEZ Developer','SEZ Developer'),
    ]

    company = models.ForeignKey('Company', on_delete=models.CASCADE, related_name='bank_reconciliations', null=True, blank=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='bank_reconciliations_created')
    name = models.CharField(max_length=255)
    address = models.TextField(blank=True)
    state = models.CharField(max_length=100, blank=True)
    country = models.CharField(max_length=100, default='India')
    pin_code = models.CharField(max_length=10, blank=True)
    mailing_name = models.CharField(max_length=255, blank=True)
    gst_type = models.CharField(max_length=100, choices=GST_TYPE_CHOICES, blank=True)
    gst_number = models.CharField(max_length=20, blank=True)
    pan_number = models.CharField(max_length=10, blank=True)
    opening_balance = models.DecimalField(max_digits=14, decimal_places=2, default=0)
    balance_type = models.CharField(max_length=10, choices=BALANCE_CHOICES, default='Credit')
    date = models.DateField(null=True, blank=True)
    bank_name = models.CharField(max_length=255, blank=True)
    account_number = models.CharField(max_length=50, blank=True)
    ifsc_code = models.CharField(max_length=20, blank=True)
    bank_id = models.CharField(max_length=50, blank=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='Active')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} - {self.bank_name}"


class BankReconciliationHistory(models.Model):
    reconciliation = models.ForeignKey(BankReconciliation, on_delete=models.CASCADE, related_name='history')
    action = models.CharField(max_length=50)
    done_by = models.CharField(max_length=255, blank=True)  # Company or Staff name
    performed_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        return f"{self.reconciliation.name} - {self.action}"


class BankReconciliationComment(models.Model):
    reconciliation = models.ForeignKey(BankReconciliation, on_delete=models.CASCADE, related_name='comments')
    text = models.TextField()
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return f"Comment on {self.reconciliation.name}"


class Country(models.Model):
    name = models.CharField(max_length=100, unique=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name