from rest_framework import serializers
from .models import *
from .models import ChartOfAccounts
from .models import StockAdjustmentReason
import json
from .models import Items
from .models import BankAccount
from .models import Invoice
from django.shortcuts import get_object_or_404


class PaymentTermsSerializer(serializers.ModelSerializer):
    class Meta:
        model = PaymentTerms
        fields = "__all__"


class DistributorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Distributor
        fields = "__all__"

class CompanySerializer(serializers.ModelSerializer):
    class Meta:
        model = Company
        fields = "__all__"

class StaffSerializer(serializers.ModelSerializer):
    class Meta:
        model = Staff
        fields = "__all__"

class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = "__all__"
        
class UnitSerializer(serializers.ModelSerializer):
    class Meta:
        model = Unit
        fields = "__all__"

class ItemSerializer(serializers.ModelSerializer):
    unit_name = serializers.CharField(source="unit.unit_name", read_only=True)
    class Meta:
        model = Items
        fields = "__all__"
        
class ChartOfAccountsSerializer(serializers.ModelSerializer):
    created_by = serializers.CharField(source="user.username", read_only=True)

    class Meta:
        model = ChartOfAccounts
        fields = [
            "id",
            "name",
            "account_type",
            "code",
            "description",
            "status",
            "created_at",
            "updated_at",
            "created_by"
        ]
        
class VendorSerializer(serializers.ModelSerializer):

    class Meta:
        model = Vendor
        fields = "__all__"

    def validate_email(self, value):
        if value and not value.lower().endswith('@gmail.com'):
            raise serializers.ValidationError("Only Gmail addresses (@gmail.com) are allowed.")
        return value

    def validate(self, attrs):
        gst_number = attrs.get('gst_number')
        pan_number = attrs.get('pan_number')

        instance = getattr(self, 'instance', None)

        gst_query = Vendor.objects.filter(
            gst_number__iexact=gst_number
        )

        pan_query = Vendor.objects.filter(
            pan_number__iexact=pan_number
        )

        if instance:
            gst_query = gst_query.exclude(id=instance.id)
            pan_query = pan_query.exclude(id=instance.id)

        if gst_number and gst_query.exists():
            raise serializers.ValidationError({
                "gst_number": "GST Number already exists."
            })

        if pan_number and pan_query.exists():
            raise serializers.ValidationError({
                "pan_number": "PAN Number already exists."
            })

        return attrs


class TermsSerializer(serializers.ModelSerializer):
    class Meta:
        model = PaymentTerms
        fields = ['id', 'payment_term_type', 'payment_term_duration', 'days']

class VendorDetailsSerializer(serializers.ModelSerializer):
    created_by = serializers.CharField(source="user.username", read_only=True)
    payment_term_name = serializers.CharField(source="payment_term.payment_term_type", read_only=True)
    payment_term_duration = serializers.IntegerField(source="payment_term.payment_term_duration", read_only=True)
    company_name_display = serializers.CharField(source="company.company_name",read_only=True)
    company_address = serializers.CharField( source="company.address",read_only=True)
    company_city = serializers.CharField(source="company.city", read_only=True)
    company_state = serializers.CharField(source="company.state",read_only=True)
    company_country = serializers.CharField(source="company.country",read_only=True)
    company_pincode = serializers.CharField(source="company.pincode",read_only=True)


    class Meta:
        model = Vendor
        fields = [
            "id",
            "user",
            "created_by",
            "company",
            "payment_term",
            "payment_term_name",
            "payment_term_duration",  
            "title",
            "first_name",
            "last_name",
            "company_name",
            "location",
            "email",
            "website",
            "phone_number",
            "status",
            "gst_type",
            "gst_number",
            "pan_number",
            "place_of_supply",
            "currency",
            "opening_balance",
            "balance_type",
            "balance",
            "credit_limit",
            "billing_street",
            "billing_city",
            "billing_pin",
            "billing_state",
            "billing_country",
            "shipping_street",
            "shipping_city",
            "shipping_pin",
            "shipping_state",
            "shipping_country",
            "created_at",
            "company_name_display",
            "company_address",
            "company_city",
            "company_state",
            "company_country",
            "company_pincode",
        ]
        
class BankAccountSerializer(serializers.ModelSerializer):
    class Meta:
        model = BankAccount
        fields = "__all__"
        
class CustomerSerializer(serializers.ModelSerializer):
    done_by = serializers.ReadOnlyField(source='creator_full_name')
    companyName = serializers.ReadOnlyField(source='company.company_name')
    company_city = serializers.ReadOnlyField(source='company.city')
    company_state = serializers.ReadOnlyField(source='company.state')
    company_country = serializers.ReadOnlyField(source='company.country')
    company_pincode = serializers.ReadOnlyField(source='company.pincode')
    class Meta:
        model = Customer
        fields = [
            'id', 'salutation', 'first_name', 'last_name', 'company_name','companyName','company_city',
            'company_state','company_country','company_pincode',
            'location', 'place_of_supply', 'gst_type', 'gst_number', 
            'pan_number', 'opening_balance', 'balance_type', 'credit_limit', 
            'balance', 'payment_term', 'email', 'mobile', 'website', 
            'billing_street', 'billing_city', 'billing_state', 'billing_pincode', 
            'billing_country', 'shipping_street', 'shipping_city', 
            'shipping_state', 'shipping_pincode', 'shipping_country', 
            'status', 'done_by', 'created_at', 'updated_at'
        ]

    def validate_email(self, value):
        if value and not value.lower().endswith('@gmail.com'):
            raise serializers.ValidationError("Only Gmail addresses (@gmail.com) are allowed.")
        return value

class CustomerHistorySerializer(serializers.ModelSerializer):
    done_by = serializers.SerializerMethodField()

    class Meta:
        model = CustomerHistory
        fields = ['id', 'done_by', 'action', 'created_at']

    def get_done_by(self, obj):
        if obj.user:
            first = obj.user.first_name
            last = obj.user.last_name
            full_name = f"{first} {last}".strip()
            
            return full_name if full_name else obj.user.username
        return "Unknown User"

class CustomerCommentSerializer(serializers.ModelSerializer):

    class Meta:
        model = CustomerComment
        fields = ['id', 'customer', 'comment', 'created_at']
        read_only_fields = ['customer']

class PriceListSerializer(serializers.ModelSerializer):
    user_name = serializers.SerializerMethodField()
    updated_by_name = serializers.SerializerMethodField()
    
    class Meta:
        model = PriceList
        fields = "__all__"

    def get_user_name(self,obj):
        user = obj.user

        if not user:
            return None
        
        if user.role == 'Company':
            if hasattr(user, 'company') and user.company:
                return user.company.company_name
            
        if user.role == 'Staff':
            return f"{user.first_name or ''} {user.last_name or ''}".strip()
        
        return user.username

    def get_updated_by_name(self,obj):
        user = obj.updated_by

        if not user:
            return None
        
        if user.role == 'Company':
            if hasattr(user, 'company') and user.company:
                return user.company.company_name
            
        if user.role == 'Staff':
            return f"{user.first_name or ''} {user.last_name or ''}".strip()
        
        return user.username
    
class PriceListCommentSerializer(serializers.ModelSerializer):
    class Meta:
        model = PriceListComment
        fields = '__all__'
        
# Employee section 

class BloodGroupSerializer(serializers.ModelSerializer):
    VALID_BLOOD_GROUPS = {
        "A+", "A-", "B+", "B-",
        "AB+", "AB-", "O+", "O-"
    }

    class Meta:
        model = BloodGroup
        fields = ["id", "name"]

    def validate_name(self, value):
        normalized = value.replace(" ", "").strip().upper()

        if normalized not in self.VALID_BLOOD_GROUPS:
            raise serializers.ValidationError("Invalid blood group")

        if BloodGroup.objects.filter(name__iexact=normalized).exists():
            raise serializers.ValidationError("Blood group already exists")

        return normalized

class EmployeeSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = Employee
        fields = ["id","full_name","email","employee_number","designation","employee_type","amount","status"]

    def get_full_name(self, obj):
        return f"{obj.first_name} {obj.second_name}"

class GetUserSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["id", "full_name"]

    def get_full_name(self, obj):
        first = obj.first_name or ""
        last = obj.last_name or ""
        return f"{first} {last}".strip()

class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = ["street", "city", "state", "pin", "country"]

class HistorySerializer(serializers.ModelSerializer):
    performed_by = GetUserSerializer()

    class Meta:
        model = EmployeeHistory
        fields = ["id", "action", "timestamp", "performed_by"]

class EmployeeDetailSerializer(serializers.ModelSerializer):

    full_name = serializers.SerializerMethodField()
    blood_group = serializers.SerializerMethodField()

    permanent_address = AddressSerializer()
    temporary_address = AddressSerializer()

    created_by = GetUserSerializer()
    history = serializers.SerializerMethodField()

    bank_details = serializers.SerializerMethodField()
    tds_details = serializers.SerializerMethodField()

    class Meta:
        model = Employee
        fields = [
            # BASIC
            "id",
            "title",
            "first_name",
            "second_name",
            "full_name",
            "alias",
            "location",
            "email",
            "employee_number",
            "mobile_no",
            "doj",
            "employee_type",
            "gender",

            # SALARY
            "salary_enabled",
            "effective_from",
            "amount",
            "hours",
            "rate",

            # GENERAL
            "designation",
            "function",
            "dob",
            "age",
            "blood_group",
            "parent_name",
            "spouse_name",
            "emergency_no",

            # BANK + TAX (raw flags)
            "account_details",
            "tds",

            # DOCUMENTS / IDS
            "pan",
            "aadhaar",
            "uan",
            "pf",
            "pr",
            "tax_no",

            # ADDRESS
            "permanent_address",
            "temporary_address",
            "same_as_permanent",

            # FILES
            "file",
            "image",

            # META
            "status",
            "agree",
            "created_by",
            "created_at",

            # CUSTOM STRUCTURES
            "bank_details",
            "tds_details",
            "history",
        ]

    def get_full_name(self, obj):
        return f"{obj.first_name} {obj.second_name}".strip()

    def get_blood_group(self, obj):
        if obj.blood_group:
            return {
                "id": obj.blood_group.id,
                "name": obj.blood_group.name
            }
        return None

    def get_history(self, obj):
        histories = obj.audits.all().order_by("-timestamp")
        return HistorySerializer(histories, many=True).data

    def get_bank_details(self, obj):
        if obj.account_details == "Yes":
            return {
                "account_number": obj.account_number,
                "ifsc": obj.ifsc,
                "bank_name": obj.bank_name,
                "branch_name": obj.branch_name,
            }
        return None

    def get_tds_details(self, obj):
        if obj.tds == "Yes":
            return {
                "tds_type": obj.tds_type,
                "tds_value": obj.tds_value,
            }
        return None
#End

class StockAdjustmentReasonSerializer(serializers.ModelSerializer):
    class Meta:
        model = StockAdjustmentReason
        fields = ['id', 'reason']



class StockItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = Items
        fields = [
            'id',
            'item_name',
            'balance_stock',
            'purchase_price',
        ]
from django.db import transaction
from .models import StockAdjustment, StockAdjustmentItem, Items
from rest_framework import serializers
from django.db import transaction
from decimal import Decimal
from .models import StockAdjustment, StockAdjustmentItem, Items

class StockAdjustmentItemSerializer(serializers.ModelSerializer):
    item_name = serializers.CharField(source='item.item_name', read_only=True)

    class Meta:
        model = StockAdjustmentItem
        fields = [
            'id', 'item', 'item_name', 'quantity_available', 'new_quantity',
            'quantity_adjusted', 'current_value', 'changed_value', 'adjusted_value'
        ]
class StockAdjustmentSerializer(serializers.ModelSerializer):
    items = StockAdjustmentItemSerializer(many=True, read_only=True)
    reason_name = serializers.CharField(source='reason.reason', read_only=True)
    created_by = serializers.CharField(source='user.username', read_only=True)
    company_name = serializers.CharField(source='company.company_name', read_only=True)
    company_address = serializers.CharField(source='company.address', read_only=True)

    class Meta:
        model = StockAdjustment
        fields = [
            'id', 'type', 'reference_number', 'date', 'account',
            'reason', 'reason_name', 'description', 'status',
            'file', 'items', 'created_by','created_at',
            'company_name', 'company_address'
        ]
        
class POrderUnitSerializer(serializers.ModelSerializer):
    class Meta:
        model = Unit
        fields = ['id', 'unit_name']

class POrderVendorSerializer(serializers.ModelSerializer):
    display_name = serializers.SerializerMethodField()
    
    class Meta:
        model = Vendor
        fields = [
            'id', 'user', 'company', 'payment_term', 'title', 'first_name', 
            'last_name', 'company_name', 'display_name', 'location', 'email', 
            'website', 'phone_number', 'status', 'gst_type', 'gst_number', 
            'pan_number', 'place_of_supply', 'currency', 'opening_balance', 
            'balance_type', 'balance', 'credit_limit', 'billing_street', 
            'billing_city', 'billing_pin', 'billing_country', 'billing_state', 
            'shipping_street', 'shipping_city', 'shipping_pin', 
            'shipping_country', 'shipping_state', 'created_at'
        ]
        read_only_fields = ['created_at', 'balance']

    def get_display_name(self, obj):
        return str(obj)

class POrderItemsSerializer(serializers.ModelSerializer):
    unit_details = POrderUnitSerializer(source='unit', read_only=True)

    class Meta:
        model = Items
        fields = [
            'id', 'company', 'user', 'unit', 'unit_details', 'item_name', 
            'type', 'hsn_code', 'sac_code', 'tax_reference', 'gst_rate', 
            'igst_rate', 'sales_price', 'purchase_price', 'current_stock', 
            'low_stock_limit', 'balance_stock', 'description', 'status', 
            'created_at'
        ]
        read_only_fields = ['created_at']

class POrderVendorListSerializer(serializers.ModelSerializer):
    display_name = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Vendor
        fields = [
            'id', 'display_name', 'title', 'first_name', 'last_name', 
            'company_name', 'location', 'email', 'phone_number', 'website',
            'status', 'gst_type', 'gst_number', 'pan_number', 'place_of_supply',
            'currency', 'opening_balance', 'balance_type', 'balance', 'credit_limit',
            'payment_term',
            'billing_street', 'billing_city', 'billing_pin', 'billing_state', 'billing_country',
            'shipping_street', 'shipping_city', 'shipping_pin', 'shipping_state', 'shipping_country',
        ]

    def get_display_name(self, obj):
        if obj.company_name:
            return obj.company_name
        return f"{obj.first_name} {obj.last_name}".strip()

class PurchaseOrderItemSerializer(serializers.ModelSerializer):

    class  Meta:
        model = PurchaseOrderItem
        fields = ['id', 'item', 'item_name', 'hsn_sac', 'qty', 'price', 'tax_percentage', 'discount_percentage', 'total']

class PurchaseOrderSerializer(serializers.ModelSerializer):
    items = PurchaseOrderItemSerializer(many=True)

    class Meta:
        model = PurchaseOrder
        fields = '__all__'
        read_only_fields = ['company']

    def to_internal_value(self, data):
        if hasattr(data, 'dict'):
            data = data.dict()
        else:
            data = data.copy()
        items = data.get('items')

        if isinstance(items, str):
            try:
                data['items'] = json.loads(items)
            except (json.JSONDecodeError, TypeError):
                pass
        return super().to_internal_value(data)

    def create(self, validated_data):
        print("validated_data: ",validated_data)
        items_data = validated_data.pop('items')
        request_user = self.context.get('request').user

        purchase_order = PurchaseOrder.objects.create(**validated_data)

        PurchaseOrderHistory.objects.create(
            user=request_user,
            purchase_order=purchase_order,
            action='Created'
        )

        for item in items_data:

            quantity = item['qty']
            itemtable = item['item']

            PurchaseOrderItem.objects.create(purchase_order=purchase_order, **item)
            itemtable.current_stock -= quantity
            itemtable.save()
        
        return purchase_order

    def update(self, instance, validated_data):
        items_data = validated_data.pop('items', None)
        request_user = self.context.get('request').user

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if items_data is not None:
            excist_items = instance.items.all()
            print("excist_items:",excist_items)

            for ex_item in excist_items:
                itemtable = ex_item.item
                quantity = ex_item.qty
                itemtable.current_stock += quantity
                itemtable.save()

            excist_items.delete()

            for item in items_data:

                quantity = item['qty']
                itemtable = item['item']

                PurchaseOrderItem.objects.create(purchase_order=instance, **item)
                itemtable.current_stock -= quantity
                itemtable.save()
        
        PurchaseOrderHistory.objects.create(
            user=request_user,
            purchase_order=instance,
            action='Edited'
        )
            
        return instance

class PurchaseOrderHistorySerializer(serializers.ModelSerializer):
    done_by = serializers.SerializerMethodField()

    class Meta:
        model = PurchaseOrderHistory
        fields = ['id', 'done_by', 'action', 'created_at']

    def get_done_by(self, obj):
        if obj.user:
            first = obj.user.first_name
            last = obj.user.last_name
            full_name = f"{first} {last}".strip()
            
            return full_name if full_name else obj.user.username
        return "Unknown User"

class PurchaseOrderCommentSerializer(serializers.ModelSerializer):

    class Meta:
        model = PurchaseOrderComment
        fields = ['id', 'purchase_order', 'comment', 'created_at']
        read_only_fields = ['purchase_order']

class CashinHandSerializer(serializers.ModelSerializer):
    class Meta:
        model = CashinHand
        fields = "__all__"

# Employee loan 
class EmployeeListSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()

    class Meta:
        model = Employee
        fields = ['id', 'name']

    def get_name(self, obj):
        return f"{obj.first_name} {obj.second_name}"
    
class EmployeeDetailForLoanSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()

    class Meta:
        model = Employee
        fields = ['id', 'name', 'email', 'employee_number', 'doj', 'amount']

    def get_name(self, obj):
        return f"{obj.first_name} {obj.second_name}"
    
class LoanPaymentTermsSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()

    class Meta:
        model = LoanPaymentTerms
        fields = ['id', 'period', 'duration', 'days', 'name']

    def get_name(self, obj):
        return f"{obj.duration} {obj.period}"
    
class EmployeeLoanSerializer(serializers.ModelSerializer):
    employee_name = serializers.SerializerMethodField()
    employee_number = serializers.CharField(source='employee.employee_number')
    email = serializers.EmailField(source='employee.email')
    payment_mode = serializers.SerializerMethodField()

    class Meta:
        model = EmployeeLoan
        fields = [
            "id",
            "loan_date",
            "employee_name",
            "employee_number",
            "email",
            "expiry_date",
            "loan_amount",
            "status"
        ]

    def get_employee_name(self, obj):
        # Access employee's first and second name
        first_name = obj.employee.first_name or ""
        second_name = obj.employee.second_name or ""
        return f"{first_name} {second_name}".strip()
    
    def get_payment_mode_name(value):
        if not value:
            return None
        try:
            bank=BankAccount.objects.get(id=int(value))
            return bank.bank_name
        except (ValueError, BankAccount.DoesNotExist):
            return value


class EmployeeLoanHistorySerializer(serializers.ModelSerializer):
    performed_by = GetUserSerializer()

    class Meta:
        model = EmployeeLoanHistory
        fields = ["id", "action", "performed_by", "timestamp"]

class EmployeeBasicSerializer(serializers.ModelSerializer):

    class Meta:
        model = Employee
        fields = [
            "id",
            "title",
            "first_name",
            "second_name",
            "email",
            "employee_number",
            "amount",
            "doj"
        ]

    
class EmployeeLoanDetailSerializer(serializers.ModelSerializer):
    employee = EmployeeBasicSerializer()
    bank_account = BankAccountSerializer()
    duration = LoanPaymentTermsSerializer()
    created_by = GetUserSerializer()
    history = serializers.SerializerMethodField()

    class Meta:
        model = EmployeeLoan
        fields = "__all__"

    def get_history(self, obj):
        audits = obj.audits.all().order_by("-timestamp")
        return EmployeeLoanHistorySerializer(audits, many=True).data
        
#End

class PriceListHistorySerializer(serializers.ModelSerializer):
    user_name = serializers.SerializerMethodField()
    
    class Meta:
        model = PriceListHistory
        fields = '__all__'

    def get_user_name(self,obj):
        user = obj.user

        if not user:
            return None
        
        if user.role == 'Company':
            if hasattr(user, 'company') and user.company:
                return user.company.company_name
            
        if user.role == 'Staff':
            return f"{user.first_name or ''} {user.last_name or ''}".strip()
        
        return user.username

class HolidaySerializer(serializers.ModelSerializer):
    history = serializers.SerializerMethodField()

    class Meta:
        model = Holiday
        fields = '__all__'
        read_only_fields = ['company']

    def get_history(self, obj):
        return HolidayHistory.objects.filter(holiday=obj).values(
            'user__username', 'action', 'created_at'
        )
        
class HolidayHistorySerializer(serializers.ModelSerializer):
    done_by = serializers.SerializerMethodField()

    class Meta:
        model = HolidayHistory
        fields = ['id', 'done_by', 'action', 'created_at']

    def get_done_by(self, obj):
        if obj.user:
            first = obj.user.first_name
            last = obj.user.last_name
            full_name = f"{first} {last}".strip()
            
            return full_name if full_name else obj.user.username
        return "Unknown User"

class HolidayCommentSerializer(serializers.ModelSerializer):

    class Meta:
        model = HolidayComment
        fields = ['id', 'holiday', 'comment', 'created_at']
        read_only_fields = ['holiday']

class SaleOrderItemSerializer(serializers.ModelSerializer):
        item = ItemSerializer(read_only=True)
        class Meta:
            model = SaleOrderItem
            fields = "__all__"


class SaleOrderSerializer(serializers.ModelSerializer):
    customer = serializers.PrimaryKeyRelatedField(
        queryset=Customer.objects.all(),
        write_only=True
    )

    customer_details = CustomerSerializer(
        source="customer",
        read_only=True
    )
    company_details = CompanySerializer(
        source="company",
        read_only=True
    )

    items = SaleOrderItemSerializer(many=True, read_only=True)
    payment_method = serializers.SerializerMethodField()

        
# purchase billing

class VendorListSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()

    class Meta:
        model = Vendor
        fields = ['id', 'name']

    def get_name(self, obj):
        return f"{obj.first_name} {obj.last_name}"
    
class CustomerListSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()

    class Meta:
        model = Customer
        fields = ['id', 'name']

    def get_name(self, obj):
        return f"{obj.first_name} {obj.last_name}"
    
class VendorDetailForBillSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()

    class Meta:
        model = Vendor
        fields = ['id', 'name', 'email', 'gst_type', 'gst_number', 'place_of_supply', 'billing_street', 'billing_city', 'billing_pin', 'billing_state', 'billing_country']

    def get_name(self, obj):
        return f"{obj.first_name} {obj.last_name}"
    
class CustomerDetailForBillSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    isSame = serializers.SerializerMethodField()

    class Meta:
        model = Customer
        fields = [
            'id', 'name', 'email', 'gst_type', 'gst_number',
            'place_of_supply', 'billing_street', 'billing_city',
            'billing_pincode', 'billing_state', 'billing_country',
            'isSame'
        ]

    def get_name(self, obj):
        return f"{obj.first_name} {obj.last_name}"

    def normalize(self, value):
        if not value:
            return ""
        return value.strip().lower()

    def get_isSame(self, obj):
        company_state = self.context.get("company_state", "")
        customer_state = obj.billing_state

        return self.normalize(company_state) == self.normalize(customer_state)
    
class ItemsListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Items
        fields = ['id', 'item_name', 'hsn_code', 'sac_code', 'purchase_price', 'gst_rate', 'igst_rate',]

class PurchaseBillSerializer(serializers.ModelSerializer):
    vendor_name = serializers.SerializerMethodField()
    email = serializers.EmailField(source='vendor.email')

    class Meta:
        model = PurchaseBill
        fields = [
            "id",
            "bill_date",
            "bill_no",
            "vendor_name",
            "email",
            "grand_total",
            "balance",
            "status"
        ]

    def get_vendor_name(self, obj):
        first_name = obj.vendor.first_name or ""
        last_name = obj.vendor.last_name or ""
        return f"{first_name} {last_name}".strip()
    
class BillPaymentTermsSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()

    class Meta:
        model = PaymentTerms
        fields = ['id', 'payment_term_type', 'payment_term_duration', 'days', 'name']

    def get_name(self, obj):
        return f"{obj.payment_term_duration} {obj.payment_term_type}"
    
class VendorBasicSerializer(serializers.ModelSerializer):

    class Meta:
        model = Vendor
        fields = [
            "id",
            "title",
            "first_name",
            "last_name",
            "email",
            "place_of_supply",
            "gst_type",
            "gst_number",
            "billing_street",
            "billing_city",
            "billing_pin",
            "billing_state",
            "billing_country"
        ]

class CustomerBasicSerializer(serializers.ModelSerializer):

    class Meta:
        model = Customer
        fields = [
            "id",
            "salutation",
            "first_name",
            "last_name",
            "email",
            "place_of_supply",
            "gst_type",
            "gst_number",
            "billing_street",
            "billing_city",
            "billing_pincode",
            "billing_state",
            "billing_country"
        ]
    
class PurchaseBillHistorySerializer(serializers.ModelSerializer):
    performed_by = GetUserSerializer()

    class Meta:
        model = PurchaseBillHistory
        fields = ["id", "action", "performed_by", "timestamp"]

class PurchaseBillItemSerializer(serializers.ModelSerializer):
    item_name = serializers.CharField(source="item.item_name", read_only=True)

    class Meta:
        model = PurchaseBillItem
        fields = [
            "id",
            "item",
            "item_name",
            "hsn_sac",
            "quantity",
            "price",
            "tax",
            "discount",
            "total",
        ]

class PurchaseBillDetailSerializer(serializers.ModelSerializer):
    vendor = VendorBasicSerializer()
    customer = CustomerBasicSerializer()
    bank_account = BankAccountSerializer()
    payment_terms = BillPaymentTermsSerializer()
    created_by = GetUserSerializer()

    items = PurchaseBillItemSerializer(many=True)
    audits = PurchaseBillHistorySerializer(many=True)

    class Meta:
        model = PurchaseBill
        fields = [
            "id",
            "vendor",
            "customer",
            "payment_terms",
            "bank_account",
            "created_by",

            "bill_no",
            "ref_no",
            "po_number",
            "bill_date",
            "due_date",
            "payment_mode",
            "note",
            "file",

            "sub_total",
            "gst",
            "igst",
            "shipping",
            "adjustment",
            "grand_total",
            "paid",
            "balance",

            "status",

            "items",
            "audits",

            "created_at",
        ]
#End

class EstimateCustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = ['id','salutation', 'first_name','last_name','gst_type','gst_number','billing_street','place_of_supply','email','billing_city','billing_state','billing_pincode','billing_country']

class EstimateItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = Items
        fields = [
            'id',
            'item_name',
            'hsn_code',
            'sac_code',
            'sales_price',
            'gst_rate',
            'igst_rate',
        ]
class EstimateCompanySerializer(serializers.ModelSerializer):
    class Meta:
        model = Company
        fields = '__all__'

class EstimatesItemSerializer(serializers.ModelSerializer):
    item_name = serializers.CharField(source='item.item_name', read_only=True)

    class Meta:
        model = EstimateItem
        fields = [
            'id', 'item', 'item_name', 'hsnsac', 'quantity',
            'price', 'tax', 'discount', 'total'
        ]
class EstimateSerializer(serializers.ModelSerializer):
    items = EstimatesItemSerializer(source='estimateitems', many=True, read_only=True)
    customer = EstimateCustomerSerializer(read_only=True)
    customer_name = serializers.SerializerMethodField()
    payment_term_name = serializers.SerializerMethodField()
    created_by = serializers.CharField(source='user.username', read_only=True)
    company_name = serializers.CharField(source='company.company_name', read_only=True)
    company_address = serializers.CharField(source='company.address', read_only=True)
    company_city = serializers.CharField(source='company.city', read_only=True)
    company_state = serializers.CharField(source='company.state', read_only=True)
    company_country = serializers.CharField(source='company.country', read_only=True)
    company_pincode = serializers.CharField(source='company.pincode', read_only=True)

    class Meta:
        model = Estimate
        fields = [
            'id',
            'estimate_number',
            'reference_number',
            'date',
            'payment_term',
            'payment_term_name',
            'expected_shipment_date',
            'payment_type',
            'notes',
            'sub_total',
            'grand_total',
            'shipping_charge',
            'adjustment',
            'gst_value',
            'igst_value',
            'status',
            'file',
            'customer',
            'customer_name',
            'items',
            'created_by',
            'created_at',
            'company_name',
            'company_address',
            'company_city',
            'company_pincode',
            'company_state',
            'company_country'
        ]
    def get_customer_name(self, obj):
        if obj.customer:
            return f"{obj.customer.salutation} {obj.customer.first_name} {obj.customer.last_name}"
        return None
    def get_payment_term_name(self, obj):
        if obj.payment_term:
            return f"{obj.payment_term.payment_term_duration} {obj.payment_term.payment_term_type}"
        return None
        
class RetainerInvoiceItemSerializer(serializers.ModelSerializer):

    class  Meta:
        model = RetainerInvoiceItem
        fields = ['id', 'item', 'item_name', 'hsn_sac', 'qty', 'price', 'discount_percentage', 'total']

class RetainerInvoiceSerializer(serializers.ModelSerializer):
    items = RetainerInvoiceItemSerializer(many=True)

    class Meta:
        model = RetainerInvoice
        fields = '__all__'
        read_only_fields = ['company']

    def to_internal_value(self, data):

        if hasattr(data, 'dict'):
            new_data = data.dict()
        else:
            new_data = data.copy()
        items_data = new_data.get('items')

        if isinstance(items_data,str):
            try:
                new_data['items'] = json.loads(items_data)
            except (json.JSONDecodeError, TypeError):
                pass
        return super().to_internal_value(new_data)
    
    def create(self, validated_data):
        request_user = self.context.get('request').user
        items_data = validated_data.pop('items')
        retail_invoice = RetainerInvoice.objects.create(**validated_data)

        for item in items_data:
            quantity = item['qty']
            itemtable = item['item']

            RetainerInvoiceItem.objects.create(retail_invoice=retail_invoice, **item)
            itemtable.current_stock -= quantity
            itemtable.save()

        RetainerInvoiceHistory.objects.create(
            user=request_user,
            retail_invoice=retail_invoice,
            action='Created'
        )
            
        return retail_invoice
    
    def update(self, instance, validated_data):
        items_data = validated_data.pop('items', None)
        request_user = self.context.get('request').user
        
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if items_data is not None:
            ex_items = instance.items.all()
            for ex_item in ex_items:
                quantity = ex_item.qty
                itemtable = ex_item.item
                itemtable.current_stock += quantity
                itemtable.save()
            ex_items.delete()
            
            for item in items_data:
                quantity = item['qty']
                itemtable = item['item']

                RetainerInvoiceItem.objects.create(retail_invoice=instance, **item)
                itemtable.current_stock -= quantity
                itemtable.save()
        
        RetainerInvoiceHistory.objects.create(
            user=request_user,
            retail_invoice=instance,
            action='Edited'
        )

        return instance

class RetainerInvoiceHistorySerializer(serializers.ModelSerializer):
    done_by = serializers.SerializerMethodField()

    class Meta:
        model = RetainerInvoiceHistory
        fields = ['id', 'done_by', 'action', 'created_at']

    def get_done_by(self, obj):
        if obj.user:
            first = obj.user.first_name
            last = obj.user.last_name
            full_name = f"{first} {last}".strip()
            
            return full_name if full_name else obj.user.username
        return "Unknown User"

class RetainerInvoiceCommentSerializer(serializers.ModelSerializer):

    class Meta:
        model = RetainerInvoiceComment
        fields = ['id', 'retail_invoice', 'comment', 'created_at']
        read_only_fields = ['retail_invoice']

class RetainerInvoiceBankNameSerializer(serializers.ModelSerializer):

    class Meta:
        model = BankAccount
        fields = ['id', 'bank_name', 'account_number']

class InvoiceSerializer(serializers.ModelSerializer):
    customer_name = serializers.SerializerMethodField()
    payment_term_name = serializers.SerializerMethodField()
    payment_term_days = serializers.SerializerMethodField()
    item_name = serializers.SerializerMethodField()
    payment_methods_name = serializers.SerializerMethodField()

    class Meta:
        model = Invoice
        fields = [
            'id','user','company','customer','email','place_of_supply',
            'gst_type','gst_number','billing_address','invoice_date',
            'payment_terms','exp_ship_date','reference_number','invoice_number',
            'order_number','payment_methods','items','note','file',
            'sub_total','grand_total','gst','igst','csgt','sgst',
            'shipping_charge','adjustment','adv_paid','balance','status',
            'created_at','customer_name','payment_term_name','payment_term_days','item_name',
            'payment_methods_name',
            ]

    def get_customer_name(self, obj):
        if obj.customer:
            return f'{obj.customer.first_name} {obj.customer.last_name}'
        return None
    
    def get_payment_term_name(self, obj):
        if obj.payment_terms:
            return f'{obj.payment_terms.payment_term_duration} {obj.payment_terms.payment_term_type}'
        return None

    def get_payment_term_days(self, obj):
        if obj.payment_terms:
            return obj.payment_terms.days
        return 0

    def get_item_name(self, obj):
        if not obj.items:
            return []

        data = []

        # ✅ handle both dict and list
        items = obj.items.values() if isinstance(obj.items, dict) else obj.items

        for item in items:
            item_id = item.get('item')

            # ✅ skip invalid IDs
            if not item_id:
                data.append({'item_name': 'N/A'})
                continue

            try:
                item_obj = Items.objects.get(id=int(item_id))
                data.append({
                    'item_name': item_obj.item_name
                })
            except (Items.DoesNotExist, ValueError, TypeError):
                data.append({'item_name': 'N/A'})

        return data
    
    def get_payment_methods_name(self, obj):
        value=obj.payment_methods

        if not value:
            return None
        
        try:
            bank = BankAccount.objects.get(id=int(value))
            return bank.bank_name
        except(ValueError, BankAccount.DoesNotExist):
            return value

class InvoiceCommentSerializer(serializers.ModelSerializer):
    class Meta:
        model = InvoiceComment
        fields = '__all__'

class InvoiceHistorySerializer(serializers.ModelSerializer):
    user_name = serializers.SerializerMethodField()
    
    class Meta:
        model = InvoiceHistory
        fields = '__all__'

    def get_user_name(self,obj):
        user = obj.user

        if not user:
            return None
        
        if user.role == 'Company':
            if hasattr(user, 'company') and user.company:
                return user.company.company_name
            
        if user.role == 'Staff':
            return f"{user.first_name or ''} {user.last_name or ''}".strip()
        
        return user.username

class CustomersSerializer(serializers.ModelSerializer):
        created_at = serializers.DateTimeField(format="%Y-%m-%dT%H:%M:%S%z", read_only=True)
        updated_at = serializers.DateTimeField(format="%Y-%m-%dT%H:%M:%S%z", read_only=True)

        class Meta:
            model = Customer
            fields = [
                'id','salutation','first_name','last_name','company_name','location',
                'place_of_supply','gst_type','gst_number','opening_balance','balance_type',
                'credit_limit','balance','payment_term','email', 'email','mobile', 'website',
                'billing_street','billing_city','billing_state', 'billing_pincode','billing_country',
                'shipping_street','shipping_city','shipping_state', 'shipping_pincode','shipping_country',
                'status','created_at','updated_at','user','company'
            ]
        
class BankHolderSerializer(serializers.ModelSerializer):
    class Meta:
        model = BankHolder
        fields = "__all__"
        
class CompanysSerializer(serializers.ModelSerializer):
    invoice_prefix = serializers.SerializerMethodField()

    class Meta:
        model = Company
        fields = "__all__"

    def get_invoice_prefix(self, obj):        
        if obj.company_name:
            return obj.company_name[:3].upper()
        
        return 'INV'
        
class BankHolderHistorySerializer(serializers.ModelSerializer):
    edited_by_name = serializers.SerializerMethodField()

    class Meta:
        model = BankHolderHistory
        fields = ["id", "bank_holder", "edited_at", "edited_by", "edited_by_name"]

    def get_edited_by_name(self, obj):
        user = obj.edited_by
        if not user:
            return ""
        full_name = f"{user.first_name or ''} {user.last_name or ''}".strip()
        return full_name or user.username or ""

class RecurringBillsSerializer(serializers.ModelSerializer):

    customer_name = serializers.SerializerMethodField()
    vendor_name = serializers.SerializerMethodField()
    payment_term_name = serializers.SerializerMethodField()
    item_name = serializers.SerializerMethodField()
    repeat_duration_name = serializers.SerializerMethodField()
    payment_method_name = serializers.SerializerMethodField()

    class Meta:
        model = RecurringBills
        fields = '__all__'

    def get_customer_name(self, obj):
        if obj.customer:
            return f'{obj.customer.first_name} {obj.customer.last_name}'
        return None
    
    def get_vendor_name(self, obj):
        if obj.vendor:
            return f'{obj.vendor.first_name} {obj.vendor.last_name}'
        return None

    def get_payment_term_name(self, obj):
        if obj.payment_terms:
            return f'{obj.payment_terms.payment_term_duration} {obj.payment_terms.payment_term_type}'
        return None

    def get_repeat_duration_name(self, obj):
        if obj.repeat_duration:
            return f'{obj.repeat_duration.repeat_duration_period} {obj.repeat_duration.repeat_duration_type}'
        return None

    def get_item_name(self, obj):
        if not obj.items:
            return []

        data = []

        # ✅ handle both dict and list
        items = obj.items.values() if isinstance(obj.items, dict) else obj.items

        for item in items:
            item_id = item.get('item')

            # ✅ skip invalid IDs
            if not item_id:
                data.append({'item_name': 'N/A'})
                continue

            try:
                item_obj = Items.objects.get(id=int(item_id))
                data.append({
                    'item_name': item_obj.item_name
                })
            except (Items.DoesNotExist, ValueError, TypeError):
                data.append({'item_name': 'N/A'})

        return data
    
    def get_payment_method_name(self, obj):
        if not obj.payment_methods:
            return None
        
        try:
            bank = BankAccount.objects.get(id=int(obj.payment_methods))
            return bank.bank_name
        except (ValueError, TypeError, BankAccount.DoesNotExist):
            return obj.payment_methods

class RecurringBillsCommentSerializer(serializers.ModelSerializer):
    class Meta:
        model = RecurringBillsComment
        fields = '__all__'

class RecurringBillsHistorySerializer(serializers.ModelSerializer):
    user_name = serializers.SerializerMethodField()
    
    class Meta:
        model = RecurringBillsHistory
        fields = '__all__'

    def get_user_name(self,obj):
        user = obj.user

        if not user:
            return None
        
        if user.role == 'Company':
            if hasattr(user, 'company') and user.company:
                return user.company.company_name
            
        if user.role == 'Staff':
            return f"{user.first_name or ''} {user.last_name or ''}".strip()
        
        return user.username

class RepeatDurationSerializer(serializers.ModelSerializer):

    class Meta:
        model=RepeatDuration
        fields=['id', 'repeat_duration_type', 'repeat_duration_period', 'days']

    def calculate_days(self, repeat_duration_type, repeat_duration_period):
        if repeat_duration_type.lower() == 'month':
            return repeat_duration_period * 30
        elif repeat_duration_type.lower() == 'years':
            return repeat_duration_period * 365
        return 0
    
    def validate(self, data):
        repeat_duration_type = data.get(
            'repeat_duration_type',
            self.instance.repeat_duration_type if self.instance else None
        )
        repeat_duration_period = data.get(
            'repeat_duration_period',
            self.instance.repeat_duration_period if self.instance else None
        )

        if not repeat_duration_type or not repeat_duration_period:
            return data
        
        queryset = RepeatDuration.objects.filter(
            repeat_duration_type__iexact=repeat_duration_type,
            repeat_duration_period=repeat_duration_period
        )

        if self.instance:
            queryset = queryset.exclude(id=self.instance.id)

        if queryset.exists():
            raise serializers.ValidationError({
                "error": "Duplicate Repeat Duration already exists"
            })

        return data

class BankAccountSerializers(serializers.ModelSerializer):
    class Meta:
        model = BankAccount
        fields = '__all__'
        
class DebitNoteItemSerializer(serializers.ModelSerializer):
        item = ItemSerializer(read_only=True)
        class Meta:
            model = DebitNoteItem
            fields = "__all__"


class DebitNoteSerializer(serializers.ModelSerializer):
    vendor = serializers.PrimaryKeyRelatedField(
        queryset=Vendor.objects.all(),
        write_only=True
    )

    vendor_details = VendorSerializer(
        source="vendor",
        read_only=True
    )
    company_details = CompanySerializer(
        source="company",
        read_only=True
    )

    debitnote = DebitNoteItemSerializer(many=True, read_only=True)
    payment_method_name = serializers.SerializerMethodField()


    class Meta:
        model = DebitNote
        fields = "__all__"

    def payment_method_name(self, obj):
        value=obj.payment_method
        
        if not value:
            return None
        
        try:
            bank = BankAccount.objects.get(id=int(value))
            return bank.bank_name
        except (ValueError, TypeError, BankAccount.DoesNotExist):
            return value
        
class EwayBillSerializer(serializers.ModelSerializer):
    company_name = serializers.CharField(
        source='company.company_name',
        read_only=True
    )

    company_code = serializers.CharField(
        source='company.company_code',
        read_only=True
    )

    customer_name = serializers.CharField(
        source='customer.customer_name',
        read_only=True
    )

    transport_mode_name = serializers.CharField(
        source='transport_mode.name',
        read_only=True
    )

    class Meta:
        model = EwayBill
        fields = '__all__'
        
# receipt note 
class VendorDetailForReceiptSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    isSame = serializers.SerializerMethodField()

    class Meta:
        model = Vendor
        fields = ['id', 'name', 'email', 'gst_type', 'gst_number', 'place_of_supply', 'billing_street', 'billing_city', 'billing_pin', 'billing_state', 'billing_country','isSame']

    def get_name(self, obj):
        return f"{obj.first_name} {obj.last_name}"
    
    def normalize(self, value):
        if not value:
            return ""
        return value.strip().lower()

    def get_isSame(self, obj):
        company_state = self.context.get("company_state", "")
        vendor_state = obj.place_of_supply

        return self.normalize(company_state) == self.normalize(vendor_state)

class ReceiptNoteSerializer(serializers.ModelSerializer):
    vendor_name = serializers.SerializerMethodField()
    email = serializers.EmailField(source='vendor.email')

    class Meta:
        model = ReceiptNote
        fields = [
            "id",
            "date",
            "receipt_no",
            "vendor_name",
            "email",
            "grand_total",
            "status",
            "convert"
        ]

    def get_vendor_name(self, obj):
        first_name = obj.vendor.first_name or ""
        last_name = obj.vendor.last_name or ""
        return f"{first_name} {last_name}".strip()

class ReceiptNoteCompanySerializer(serializers.Serializer):
    id = serializers.IntegerField()
    company_name = serializers.CharField()
    city = serializers.CharField(allow_null=True)
    state = serializers.CharField(allow_null=True)
    country = serializers.CharField(allow_null=True)
    pincode = serializers.CharField(allow_null=True)
    address = serializers.CharField(allow_null=True)
    
class ReceiptNoteHistorySerializer(serializers.ModelSerializer):
    performed_by = GetUserSerializer()

    class Meta:
        model = ReceiptNoteHistory
        fields = ["id", "action", "performed_by", "timestamp"]

class ReceiptNoteItemSerializer(serializers.ModelSerializer):
    item_name = serializers.CharField(source="item.item_name", read_only=True)

    class Meta:
        model = ReceiptNoteItem
        fields = [
            "id",
            "item",
            "item_name",
            "hsn_sac",
            "quantity",
            "price",
            "tax",
            "discount",
            "total",
        ]
    
class ReceiptNoteDetailSerializer(serializers.ModelSerializer):
    vendor = VendorBasicSerializer()
    company = serializers.SerializerMethodField()
    created_by = GetUserSerializer()
    items = ReceiptNoteItemSerializer(many=True)
    audits = ReceiptNoteHistorySerializer(many=True)

    class Meta:
        model = ReceiptNote
        fields = [
            "id",
            "vendor",
            "company",
            "created_by",
            "receipt_no",
            "ref_no",
            "date",
            "note",
            "file",

            "sub_total",
            "gst",
            "igst",
            "shipping",
            "adjustment",
            "grand_total",
            "status",
            "items",
            "audits",
            "created_at",
        ]

    def get_company(self, obj):

        user = obj.created_by

        if not user:
            return None

        company = Company.objects.filter(user=user).first()

        if not company:

            staff = Staff.objects.select_related("company").filter(user=user).first()

            if staff:
                company = staff.company

        if not company:
            return None

        return ReceiptNoteCompanySerializer(company).data
#End

class PurchaseOrderConvertHistorySerializer(serializers.ModelSerializer):
    user = GetUserSerializer()

    class Meta:
        model = PurchaseOrderHistory
        fields = ["id", "action", "user", "created_at"]

class PurchaseOrderConvertItemSerializer(serializers.ModelSerializer):

    class Meta:
        model = PurchaseOrderItem
        fields = [
            "id",
            "item",
            "item_name",
            "hsn_sac",
            "qty",
            "price",
            "tax_percentage",
            "discount_percentage",
            "total",
        ]
        
class PurchaseOrderDetailSerializer(serializers.ModelSerializer):
    vendor = VendorBasicSerializer()
    customer = CustomerBasicSerializer()
    payment_term = BillPaymentTermsSerializer()

    items = PurchaseOrderConvertItemSerializer(many=True)
    history = PurchaseOrderConvertHistorySerializer(many=True)

    class Meta:
        model = PurchaseOrder
        fields = [
            "id",
            "vendor",
            "customer",
            "payment_term",

            "po_number",
            "po_date",
            "end_date",
            "payment_type",
            "note",
            "upload_file",

            "sub_total",
            "gst",
            "igst",
            "shipping_charge",
            "adjustment",
            "grand_total",
            "paid_amount",
            "balance_amount",
            "status",
            "items",
            "history",
        ]
        
class EmployeeLoanReportSerializer(serializers.ModelSerializer):
    employee_name = serializers.SerializerMethodField()
    emp_no = serializers.CharField(source='employee.employee_number', read_only=True)
    loan_date = serializers.DateField(format="%d-%m-%Y")
    loan_expiry_date = serializers.DateField(format="%d-%m-%Y", source='expiry_date')
    balance = serializers.SerializerMethodField()

    class Meta:
        model = EmployeeLoan
        fields = ['id', 'employee_name', 'emp_no', 'loan_date', 'loan_expiry_date', 'loan_amount', 'balance', 'status']

    def get_employee_name(self, obj):
        if obj.employee:
            return f"{obj.employee.first_name} {obj.employee.second_name}".strip()
        return ""

    def get_balance(self, obj):
        return str(obj.loan_amount)

class BloodSerializer(serializers.ModelSerializer):
    class Meta:
        model = BloodGroup
        fields = ['id', 'name']

class EmployeeAddressSerializer(serializers.ModelSerializer):

    class Meta:
        model = Address
        fields = [
            'street',
            'city',
            'state',
            'pin',
            'country'
        ]

class Employees_Serializer(serializers.ModelSerializer):

    permanent_address = EmployeeAddressSerializer(required=False)
    temporary_address = EmployeeAddressSerializer(required=False)

    class Meta:
        model = Employee
        fields = '__all__'
        read_only_fields = ['created_by', 'created_at']

    def create(self, validated_data):

        permanent_address_data = validated_data.pop(
            'permanent_address',
            None
        )

        temporary_address_data = validated_data.pop(
            'temporary_address',
            None
        )

        same_as_permanent = validated_data.get(
            'same_as_permanent',
            False
        )

        permanent_address = None

        if permanent_address_data:

            permanent_address = Address.objects.create(
                **permanent_address_data
            )

        temporary_address = None

        if same_as_permanent and permanent_address:

            temporary_address = Address.objects.create(
                street=permanent_address.street,
                city=permanent_address.city,
                state=permanent_address.state,
                pin=permanent_address.pin,
                country=permanent_address.country
            )

        elif temporary_address_data:

            temporary_address = Address.objects.create(
                **temporary_address_data
            )

        employee = Employee.objects.create(
            permanent_address=permanent_address,
            temporary_address=temporary_address,
            created_by=self.context['request'].user,
            **validated_data
        )

        return employee
        
class EmployeeLeaveSerializer(serializers.ModelSerializer):

    employee_name = serializers.SerializerMethodField()

    class Meta:
        model = Employeeleave
        fields = [
            "emp_id",
            "employee_name",
            "start_date",
            "end_date",
            "leave_reason"
        ]

        extra_kwargs = {
            "emp_id": {"required": False}
        }

    def get_employee_name(
        self,
        obj
    ):

        if obj.emp_id:

            return (
                f"{obj.emp_id.first_name} "
                f"{obj.emp_id.second_name}"
            )

        return ""    
    
    def validate(self, data):

        employee = self.context.get("employee")

        start_date = data.get("start_date")
        end_date = data.get("end_date")

        if end_date < start_date:

            raise serializers.ValidationError({
                "end_date": "End date must be greater than start date"
            })

        leave_exists = Employeeleave.objects.filter(
            emp_id=employee,
            start_date__lte=end_date,
            end_date__gte=start_date
        ).exists()

        if leave_exists:

            raise serializers.ValidationError({
                "error": "Leave already applied between selected dates"
            })

        holidays = Holiday.objects.filter(
            start_date__lte=end_date,
            end_date__gte=start_date
        )

        if holidays.exists():

            holiday_names = [
                holiday.holiday_name
                for holiday in holidays
            ]

            raise serializers.ValidationError({
                "error": f"Cannot apply leave on holiday dates. Holiday: {', '.join(holiday_names)}"
            })

        return data
    

import calendar

class EmployeeLeaveListSerializer(serializers.ModelSerializer):

    employee_name = serializers.SerializerMethodField()
    month = serializers.SerializerMethodField()
    year = serializers.SerializerMethodField()
    total_days_in_month = serializers.SerializerMethodField()
    total_holidays_in_month = serializers.SerializerMethodField()
    total_leave_days_in_month = serializers.SerializerMethodField()
    working_days_in_month = serializers.SerializerMethodField()

    class Meta:
        model = Employeeleave

        fields = [
            "id",
            "emp_id",
            "employee_name",
            "month",
            "year",
            "start_date",
            "end_date",
            "leave_reason",
            "no_of_days",
            "total_days_in_month",
            "total_holidays_in_month",
            "total_leave_days_in_month",
            "working_days_in_month",
            "leave_applied_date"
        ]
    def get_emp_id(self, obj):

        return obj.emp_id.id
    
    def get_employee_name(self, obj):

        return f"{obj.emp_id.first_name} {obj.emp_id.second_name}"

    def get_month(self, obj):

        return obj.start_date.strftime("%B")

    def get_year(self, obj):

        return obj.start_date.year

    def get_total_days_in_month(self, obj):

        year = obj.start_date.year
        month = obj.start_date.month

        return calendar.monthrange(year, month)[1]

    def get_total_holidays_in_month(self, obj):

        year = obj.start_date.year
        month = obj.start_date.month

        company = self.context.get("company")

        holidays = Holiday.objects.filter(
            company=company,
            start_date__year=year,
            start_date__month=month
        )

        total_holidays = 0

        for holiday in holidays:

            total_holidays += (
                (holiday.end_date - holiday.start_date).days + 1
            )

        return total_holidays

    def get_total_leave_days_in_month(self, obj):

        year = obj.start_date.year
        month = obj.start_date.month

        leaves = Employeeleave.objects.filter(
            emp_id=obj.emp_id,
            start_date__year=year,
            start_date__month=month
        )

        total_leave_days = 0

        for leave in leaves:

            total_leave_days += leave.no_of_days

        return total_leave_days

    def get_working_days_in_month(self, obj):

        year = obj.start_date.year
        month = obj.start_date.month

        total_days = calendar.monthrange(year, month)[1]

        company = self.context.get("company")

        holidays = Holiday.objects.filter(
            company=company,
            start_date__year=year,
            start_date__month=month
        )

        total_holidays = 0

        for holiday in holidays:

            total_holidays += (
                (holiday.end_date - holiday.start_date).days + 1
            )

        leaves = Employeeleave.objects.filter(
            emp_id=obj.emp_id,
            start_date__year=year,
            start_date__month=month
        )

        total_leave_days = 0

        for leave in leaves:

            total_leave_days += leave.no_of_days

        working_days = (
            total_days
            - total_holidays
            - total_leave_days
        )

        return working_days
    

class EmployeeLeaveDetailsSerializer(serializers.ModelSerializer):

    employee_name = serializers.SerializerMethodField()
    class Meta:
        model = Employeeleave
        fields = [

            "id",
            "employee_name",
            "start_date",
            "end_date",
            "leave_reason",
            "no_of_days",
            "leave_applied_date",

        ]

    def get_employee_name(self, obj):

        return (
            f"{obj.emp_id.first_name} "
            f"{obj.emp_id.second_name}"
        )
    

class EmployeeLeaveCommentSerializer(serializers.ModelSerializer):
    created_by_name = serializers.SerializerMethodField()
    class Meta:
        model = EmployeeLeaveComment

        fields = [
            "id",
            "text",
            "created_by_name",
            "created_at"
        ]

    def get_created_by_name(
        self,
        obj
    ):

        if obj.created_by:

            return obj.created_by.username

        return "Unknown"
    
class EmployeeSalarySerializer(serializers.ModelSerializer):

    class Meta:
        model = EmployeeSalary

        fields = "__all__"
    

class EmployeeSalaryListSerializer(serializers.ModelSerializer):

    employee_name = serializers.SerializerMethodField()
    employee_number = serializers.SerializerMethodField()
    designation = serializers.SerializerMethodField()
    email = serializers.SerializerMethodField()
    amount = serializers.SerializerMethodField()
    doj = serializers.SerializerMethodField()

    class Meta:

        model = EmployeeSalary

        fields = [
            "id",
            "emp_id",
            "employee_name",
            "employee_number",
            "email",
            "designation",
            "date",
            "month",
            "year",
            "doj",
            "amount",
            "basic_salary",
            "casual_leave",
            "hra",
            "c_allowance",
            "bonus",
            "o_allowance",
            "cuttings",
            "total_amount",
            "description",
            "status"
        ]

    def get_employee_name(self, obj):
        return f"{obj.emp_id.first_name} {obj.emp_id.second_name}"

    def get_employee_number(self, obj):
        return obj.emp_id.employee_number

    def get_designation(self, obj):
        return obj.emp_id.designation
    
    def get_email(self, obj):
        return obj.emp_id.email
    
    def get_amount(self, obj):
        return obj.emp_id.amount
    
    def get_doj(self, obj):
        return obj.emp_id.doj
    

class EmployeeSalaryCommentSerializer(serializers.ModelSerializer):
    created_by_name = serializers.SerializerMethodField()
    class Meta:
        model = EmployeeSalaryComment

        fields = [
            "id",
            "text",
            "created_by_name",
            "created_at"
        ]

    def get_created_by_name(
        self,
        obj
    ):

        if obj.created_by:

            return obj.created_by.username

        return "Unknown"

class Customers_Serializer(serializers.ModelSerializer):

    class Meta:
        model = Customer
        fields = "__all__"
        read_only_fields = ["user", "company", "created_at", "updated_at"]
        
class RepeatEntrySerializer(serializers.ModelSerializer):
    class Meta:
        model = RepeatEntry
        fields = "__all__"

class UnitsSerializer(serializers.ModelSerializer):
    class Meta:
        model = Unit
        fields = "__all__"



class ItemsSerializer(serializers.ModelSerializer):

    unit_details = UnitsSerializer(
        source='unit',
        read_only=True
    )

    class Meta:

        model = Items

        fields = [
            'id',
            'company',
            'user',
            'unit',
            'unit_details',
            'item_name',
            'type',
            'hsn_code',
            'sac_code',
            'tax_reference',
            'gst_rate',
            'igst_rate',
            'sales_price',
            'purchase_price',
            'current_stock',
            'low_stock_limit',
            'balance_stock',
            'description',
            'status',
            'created_at',
        ]


class BankAccountsSerializer(serializers.ModelSerializer):

    class Meta:
        model = BankAccount
        fields = "__all__"


class RecurringInvoiceItemSerializer(serializers.ModelSerializer):

    item_name = serializers.CharField(
        source="item.item_name",
        read_only=True
    )

    class Meta:
        model = RecurringInvoiceItem

        fields = [
            "item",
            "item_name",
            "hs",
            "qty",
            "price",
            "tax",
            "discount",
            "total"
        ]


class RecurringInvoiceSerializer(serializers.ModelSerializer):

    items = RecurringInvoiceItemSerializer(many=True, required=False, read_only=True)
    customer_name = serializers.SerializerMethodField()
    email = serializers.SerializerMethodField()
    place_of_supply = serializers.SerializerMethodField()
    billing_address = serializers.SerializerMethodField()
    gst_type = serializers.SerializerMethodField()
    gst_number = serializers.SerializerMethodField()

    company_id = serializers.IntegerField(source='company.id', read_only=True)
    company_name = serializers.SerializerMethodField()
    company_address = serializers.SerializerMethodField()

    bank_name = serializers.SerializerMethodField()

    payment_term_name = serializers.SerializerMethodField()
    payment_term_days = serializers.SerializerMethodField()

    class Meta:
        model = RecurringInvoice

        fields = [
            "id",
            "customer",
            "customer_name",
            "place_of_supply",
            "billing_address",
            "email",
            "company_id",
            "company_name",
            "company_address",
            "gst_type",
            "gst_number",
            "recurring_no",
            "reference_no",
            "profile",
            "entry_type",
            "date",
            "payment_term",
            "payment_term_name",
            "payment_term_days",
            "end_date",
            "order_no",
            "payment_method",
            "bank_account",
            "bank_name",
            "repeat",
            "file",
            "notes",
            "sub_total",
            "gst",
            "igst",
            "shipping",
            "adjustment",
            "grand_total",
            "paid_amount",
            "balance_amount",
            "status",
            "items",
            "conversionstatus"
        ]
    def get_customer_name(self, obj):
        if obj.customer:
            return f"{obj.customer.first_name} {obj.customer.last_name}"
        
    def get_email(self, obj):
        if obj.customer:
            return obj.customer.email
        
    def get_billing_address(self, obj):
        if obj.customer:
            return f"{obj.customer.billing_street}, {obj.customer.billing_city}, {obj.customer.billing_state}, {obj.customer.billing_country}, {obj.customer.billing_pincode}"
        
    def get_place_of_supply(self, obj):
        if obj.customer:
            return obj.customer.place_of_supply
        
    def get_gst_type(self, obj):
        if obj.customer:
            return obj.customer.gst_type
        
    def get_gst_number(self, obj):
        if obj.customer:
            return obj.customer.gst_number
        
    def get_company_name(self, obj):
        if obj.company:
            return obj.company.company_name
        
    def get_company_address(self, obj):
        if obj.company:
            return f"{obj.company.city}, {obj.company.state}, {obj.company.country}, {obj.company.pincode}"
        
    def get_bank_name(self, obj):
        if obj.bank_account:
            return f"{obj.bank_account.bank_name} - {obj.bank_account.account_number}"

        return ""

    def get_payment_term_name(self, obj):
        if obj.payment_term:
            return(
                f"{obj.payment_term.payment_term_duration}"
                f"{obj.payment_term.payment_term_type}"
            )
        return None

    def get_payment_term_days(self, obj):
        if obj.payment_term:
            return obj.payment_term.days
        return 0


class RecurringCommentSerializer(serializers.ModelSerializer):
    created_by_name = serializers.SerializerMethodField()
    class Meta:
        model = RecurringComment

        fields = [
            "id",
            "text",
            "created_by_name",
            "created_at"
        ]

    def get_created_by_name(
        self,
        obj
    ):

        if obj.created_by:

            return obj.created_by.username

        return "Unknown"
        
class ExpenseSerializer(serializers.ModelSerializer):
    expense_account_name = serializers.CharField(source='expense_account.account_name', read_only=True)
    payment_type_name = serializers.SerializerMethodField()
    
    class Meta:
        model = Expense
        fields = "__all__"

    def get_payment_type_name(self, obj):
        value=obj.payment_type
        if not value:
            return None
        
        try:
            bank = BankAccount.objects.get(id=int(value))
            return bank.bank_name
        except(ValueError, TypeError, BankAccount.DoesNotExist):
            return value
        
class Estimate_ItemSerializer(serializers.ModelSerializer):

    item_name = serializers.CharField(
        source="item.item_name",
        read_only=True
    )

    class Meta:
        model = EstimateItem
        fields = [
            "id",
            "item",
            "item_name",
            "hsnsac",
            "quantity",
            "price",
            "tax",
            "discount",
            "total",
            "created_at"
        ]


class Estimate_ListSerializer(serializers.ModelSerializer):

    customer_id = serializers.IntegerField(
        source="customer.id",
        read_only=True
    )

    customer_name = serializers.CharField(
        source="customer.first_name",
        read_only=True
    )

    class Meta:
        model = Estimate
        fields = [
            "id",
            "estimate_number",
            "reference_number",
            "date",
            "customer",
            "customer_name",
            "grand_total",
            "status",
            "created_at"
        ]

class Estimate_DetailSerializer(serializers.ModelSerializer):

    customer_id = serializers.IntegerField(
        source="customer.id",
        read_only=True
    )

    customer_name = serializers.CharField(
        source="customer.customer_name",
        read_only=True
    )

    payment_term_name = serializers.CharField(
        source="payment_term.payment_terms_name",
        read_only=True
    )

    estimateitems = Estimate_ItemSerializer(
        many=True,
        read_only=True
    )

    email = serializers.SerializerMethodField()
    place_of_supply = serializers.SerializerMethodField()
    billing_address = serializers.SerializerMethodField()
    gst_type = serializers.SerializerMethodField()
    gst_number = serializers.SerializerMethodField()

    class Meta:
        model = Estimate
        fields = [
            "id",
            "customer_id",
            "customer_name",
            "estimate_number",
            "place_of_supply",
            "billing_address",
            "email",
            "gst_type",
            "gst_number",
            "reference_number",
            "date",
            "payment_term",
            "payment_term_name",
            "expected_shipment_date",
            "payment_type",
            "notes",
            "status",
            "file",
            "balance",
            "sub_total",
            "grand_total",
            "shipping_charge",
            "adjustment",
            "gst_value",
            "igst_value",
            "estimateitems",
            "created_at",
        ]
    
    def get_email(self, obj):
        if obj.customer:
            return obj.customer.email
        
    def get_billing_address(self, obj):
        if obj.customer:
            return f"{obj.customer.billing_street}, {obj.customer.billing_city}, {obj.customer.billing_state}, {obj.customer.billing_country}, {obj.customer.billing_pincode}"
        
    def get_place_of_supply(self, obj):
        if obj.customer:
            return obj.customer.place_of_supply
        
    def get_gst_type(self, obj):
        if obj.customer:
            return obj.customer.gst_type
        
    def get_gst_number(self, obj):
        if obj.customer:
            return obj.customer.gst_number
        return ""


class RetainingBillItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = RetainingBillItem
        fields = "__all__"
        read_only_fields = ('bill',)

class RetainingBillSerializer(serializers.ModelSerializer):
    items = RetainingBillItemSerializer(many=True, required=False)
    vendor_name = serializers.SerializerMethodField(read_only=True)
    vendor_company = serializers.SerializerMethodField(read_only=True)
    vendor_email = serializers.SerializerMethodField(read_only=True)
    customer_name = serializers.SerializerMethodField(read_only=True)
    customer_email = serializers.SerializerMethodField(read_only=True)
    customer_gst_type = serializers.SerializerMethodField(read_only=True)
    customer_gst_number = serializers.SerializerMethodField(read_only=True)
    customer_place_of_supply = serializers.SerializerMethodField(read_only=True)
    customer_billing_address = serializers.SerializerMethodField(read_only=True)
    conversion_label = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = RetainingBill
        fields = "__all__"
        read_only_fields = ("conversion_type","converted_record_id","converted_number",)

    def get_vendor_name(self, obj):
        if obj.vendor:
            first = obj.vendor.first_name or ""
            last = obj.vendor.last_name or ""
            return f"{first} {last}".strip()
        return ""

    def get_vendor_company(self, obj):
        return obj.vendor.company_name if obj.vendor else ""

    def get_vendor_email(self, obj):
        return obj.vendor.email if obj.vendor else ""

    def get_customer_name(self, obj):
        if not obj.customer:
            return ""
        if obj.customer.first_name or obj.customer.last_name:
            return f"{obj.customer.first_name or ''} {obj.customer.last_name or ''}".strip()
        return obj.customer.company_name or ""

    def get_customer_email(self, obj):
        return obj.customer.email if obj.customer else ""

    def get_customer_gst_type(self, obj):
        return obj.customer.gst_type if obj.customer else ""

    def get_customer_gst_number(self, obj):
        return obj.customer.gst_number if obj.customer else ""

    def get_customer_place_of_supply(self, obj):
        return obj.customer.place_of_supply if obj.customer else ""

    def get_customer_billing_address(self, obj):
        if not obj.customer:
            return ""

        parts = [
            obj.customer.billing_street,
            obj.customer.billing_city,
            obj.customer.billing_state,
            obj.customer.billing_pincode,
            obj.customer.billing_country,
        ]

        return ", ".join([p for p in parts if p])

    def get_conversion_label(self, obj):
        if obj.conversion_type == "PURCHASE_ORDER":
            return f"Converted to Purchase Order – {obj.converted_number or ''}"
        if obj.conversion_type == "PURCHASE_BILL":
            return f"Converted to Purchase Bill – {obj.converted_number or ''}"
        if obj.conversion_type == "RECURRING_BILL":
            return f"Converted to Recurring Bill – {obj.converted_number or ''}"
        return ""

    def create(self, validated_data):
        items_data = validated_data.pop('items', [])
        bill = RetainingBill.objects.create(**validated_data)

        for item_data in items_data:
            RetainingBillItem.objects.create(bill=bill, **item_data)
        return bill

    def update(self, instance, validated_data):
        items_data = validated_data.pop('items', None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if items_data is not None:
            instance.items.all().delete()
            for item_data in items_data:
                RetainingBillItem.objects.create(bill=instance, **item_data)
        return instance


from .models import RetainingBillComment, RetainingBillHistory

class RetainingBillCommentSerializer(serializers.ModelSerializer):
    class Meta:
        model = RetainingBillComment
        fields = '__all__'

class RetainingBillHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = RetainingBillHistory
        fields = '__all__'
        
class PaymentReceivedInvoiceSerializer(serializers.ModelSerializer):

    class  Meta:
        model = Invoice
        fields = ['id', 'invoice_date', 'exp_ship_date', 'invoice_number', 'grand_total', 'adv_paid', 'balance']

class PaymentReceivedRecInvoiceSerializer(serializers.ModelSerializer):

    class  Meta:
        model = RecurringInvoice
        fields = ['id', 'date', 'end_date', 'recurring_no', 'grand_total', 'paid_amount', 'balance_amount']

class PaymentReceivedCreditNoteSerializer(serializers.ModelSerializer):

    class  Meta:
        model = CreditNote
        fields = ['id', 'date', 'credit_note_number', 'grand_total', 'paid_amount', 'balance_amount']

class PaymentReceivedItemSerializer(serializers.ModelSerializer):

    class  Meta:
        model = PaymentReceivedItem
        fields = ['date', 'due_date', 'invoice_type', 'invoice_number', 'amount', 'paid', 'balance','customer_id', 'invoice_id', 'recurring_id', 'credit_id']

class PaymentReceivedSerializer(serializers.ModelSerializer):
    items = PaymentReceivedItemSerializer(many=True)

    class Meta:
        model = PaymentReceived
        fields = '__all__'
        read_only_fields = ['company']
    
    def create(self, validated_data):
        request_user = self.context.get('request').user
        items_data = validated_data.pop('items')
        print("items_data Request Data:", items_data)
        with transaction.atomic():
            payment_received = PaymentReceived.objects.create(**validated_data)

            for item in items_data:
                PaymentReceivedItem.objects.create(payment_received=payment_received, **item)

            PaymentReceivedHistory.objects.create(
                user=request_user,
                payment_received=payment_received,
                action='Created'
            )
                
            return payment_received
    
    def update(self, instance, validated_data):
        items_data = validated_data.pop('items', None)
        request_user = self.context.get('request').user

        with transaction.atomic():
            for attr, value in validated_data.items():
                setattr(instance, attr, value)
            instance.save()

            if items_data is not None:
                ex_items = instance.items.all()
                ex_items.delete()
                
                for item in items_data:
                    PaymentReceivedItem.objects.create(payment_received=instance, **item)
        
            PaymentReceivedHistory.objects.create(
                user=request_user,
                payment_received=instance,
                action='Edited'
            )

            return instance

class PaymentReceivedHistorySerializer(serializers.ModelSerializer):
    done_by = serializers.SerializerMethodField()

    class Meta:
        model = PaymentReceivedHistory
        fields = ['id', 'done_by', 'action', 'created_at']

    def get_done_by(self, obj):
        if obj.user:
            first = obj.user.first_name
            last = obj.user.last_name
            full_name = f"{first} {last}".strip()
            
            return full_name if full_name else obj.user.username
        return "Unknown User"

class PaymentReceivedCommentSerializer(serializers.ModelSerializer):

    class Meta:
        model = PaymentReceivedComment
        fields = ['id', 'payment_received', 'comment', 'created_at']
        read_only_fields = ['payment_received']

class RetainerInvoiceListSerializer(serializers.ModelSerializer):
    customer_id = serializers.IntegerField(source="customer.id", read_only=True)
    customer_name = serializers.SerializerMethodField()
    customer_email = serializers.CharField(source="customer.email", read_only=True)

    class Meta:
        model = RetainerInvoice
        fields = [
            "id",
            "customer_id",
            "customer_name",
            "customer_email",
            "invoice_number",
            "invoice_date",
            "status",
            "balance_amount",
            "grand_total",
            "is_converted",
            "conversion_type",
            "converted_bill_id",
        ]

    def get_customer_name(self, obj):
        first_name = obj.customer.first_name or ""
        last_name = obj.customer.last_name or ""

        return f"{first_name} {last_name}".strip()
    
class RetainerInvoiceItemsSerializer(serializers.ModelSerializer):
    tax_percentage = serializers.SerializerMethodField()

    class Meta:
        model = RetainerInvoiceItem
        fields = [
            "id",
            "item",
            "item_name",
            "hsn_sac",
            "qty",
            "price",
            "discount_percentage",
            "tax_percentage",
            "total",
        ]

    def get_tax_percentage(self, obj):
        is_same = self.context.get("is_same", False)

        if is_same:
            return obj.item.gst_rate

        return obj.item.igst_rate
    

class RetainerInvoiceDetailedSerializer(serializers.ModelSerializer):
    customer = CustomerBasicSerializer()
    items = serializers.SerializerMethodField()
    is_same = serializers.SerializerMethodField()

    class Meta:
        model = RetainerInvoice
        fields = [
            "id",
            "customer",

            "invoice_number",
            "reference_number",
            "invoice_date",
            "status",
            "payment_type",
            "note",
            "upload_file",
            "sub_total",
            "adjustment",
            "grand_total",
            "paid_amount",
            "balance_amount",
            "items",
            "is_same",
            "status"
        ]

    def get_is_same(self, obj):
        request = self.context.get("request")

        if not request:
            return False

        user = request.user

        company_state = None

        if user.role == "Company":
            company_state = user.company.state

        elif user.role == "Staff":
            company_state = user.staff.company.state

        customer_pos = obj.customer.place_of_supply

        if not company_state or not customer_pos:
            return False

        return (
            company_state.strip().lower()
            == customer_pos.strip().lower()
        )
    
    def get_items(self, obj):
        is_same = self.get_is_same(obj)

        return RetainerInvoiceItemsSerializer(
            obj.items.all(),
            many=True,
            context={
                **self.context,
                "is_same": is_same,
            }
        ).data
        
class PaymentReceivedInvoiceItemExcistSerializer(serializers.ModelSerializer):

    class  Meta:
        model = PaymentReceivedItem
        fields = ['customer_id', 'invoice_id', 'recurring_id', 'credit_id']
        
class PaymentMadeSerializer(serializers.ModelSerializer):
    vendor_name = serializers.SerializerMethodField()
    payment_method_name = serializers.SerializerMethodField()

    class Meta:
        model = PaymentMade
        fields = ['id','company','user','vendor',
                  'payment_made_number','reference_number',
                  'date','payment_method','bank_account',
                  'email','gst_type','gst_number','place_of_supply'
                  ,'billing_address','notes','file','total_amount',
                  'total_paid_amount','total_balance','status','created_at',
                  'updated_at','vendor_name','payment_method_name'
                ]

    def get_vendor_name(self, obj):
        if obj.vendor:
            return f'{obj.vendor.first_name} {obj.vendor.last_name}'
        return None

    def get_payment_method_name(self,obj):
        print('payment_made:', obj.payment_method)
        print('bank_account:', obj.bank_account)

        if obj.bank_account:
            return obj.bank_account.bank_name
        
        if obj.payment_method and obj.payment_method.startswith('bank_'):
            try:
                bank_id = int(obj.payment_method.replace('bank_',''))
                print('bank_id:',bank_id)
                return BankAccount.objects.get(id=bank_id).bank_name
            except (ValueError, BankAccount.DoesNotExist):
                return None
        
        return obj.payment_method

class PurchaseBillsSerializer(serializers.ModelSerializer):
    vendor_name = serializers.SerializerMethodField()
    email = serializers.EmailField(source='vendor.email')
    payment_mode_name = serializers.SerializerMethodField()

    class Meta:
        model = PurchaseBill
        fields=['id','vendor','customer','bill_no',
                'ref_no','po_number','bill_date',
                'due_date','payment_terms','payment_mode',
                'bank_account','note','file','sub_total',
                'gst','igst','shipping','adjustment','grand_total',
                'paid','balance','status','created_by','created_at',
                'vendor_name','email','payment_mode_name',
                ]

    def get_vendor_name(self, obj):
        first_name = obj.vendor.first_name or ""
        last_name = obj.vendor.last_name or ""
        return f"{first_name} {last_name}".strip()
    
    def get_payment_mode_name(self, obj):
        if obj.payment_mode == 'bank' and obj.bank_account:
            return obj.bank_account.bank_name
        return None
    
class PaymentMadeTransactionSerializer(serializers.ModelSerializer):

    payment_made = serializers.SerializerMethodField()
    purchase_bill = serializers.SerializerMethodField()
    recurring_bill = serializers.SerializerMethodField()
    debit_note = serializers.SerializerMethodField()

    class Meta:
        model = PaymentMadeTransaction
        fields = [
            'id',
            'payment_made',
            'transaction_type',
            'purchase_bill_id',
            'recurring_bill_id',
            'debit_note_id',
            'purchase_bill',
            'recurring_bill',
            'debit_note',
        ]

    def get_payment_made(self, obj):
        if not obj.payment_made:
            return None
        return PaymentMadeSerializer(obj.payment_made).data

    def get_purchase_bill(self, obj):
        if not obj.purchase_bill_id:
            return None
        bill = PurchaseBill.objects.filter(id=obj.purchase_bill_id).first()
        return PurchaseBillsSerializer(bill).data if bill else None

    def get_recurring_bill(self, obj):
        if not obj.recurring_bill_id:
            return None
        bill = RecurringBills.objects.filter(id=obj.recurring_bill_id).first()
        return RecurringBillsSerializer(bill).data if bill else None

    def get_debit_note(self, obj):
        if not obj.debit_note_id:
            return None
        note = DebitNote.objects.filter(id=obj.debit_note_id).first()
        return DebitNoteSerializer(note).data if note else None

class PurchaseOrdersSerializer(serializers.ModelSerializer):
    user = serializers.SerializerMethodField()
    customer_name = serializers.SerializerMethodField()
    payment_type_name = serializers.SerializerMethodField()

    class Meta:
        model = PurchaseOrder
        fields = '__all__'

    def get_user(self, obj):
        return obj.company.user.username if obj.company and obj.company.user else None
    
    def get_customer_name(self, obj):
        if obj.customer:
            return f'{obj.customer.first_name} {obj.customer.last_name}'
        return None
    
    def get_payment_type_name(self,obj):
        value=obj.payment_type
        if not value:
            return None
        try:
            bank=BankAccount.objects.get(id=int(value))
            return bank.bank_name
        except (ValueError, BankAccount.DoesNotExist):
            return value

class CreditNoteSerializer(serializers.ModelSerializer):
    payment_method_name = serializers.SerializerMethodField()

    class Meta:
        model = PurchaseOrder
        fields = '__all__'

    def get_payment_method_name(self, obj):
        value=obj.payment_method
        
        if not value:
            return None
        try:
            bank=BankAccount.objects.get(id=int(value))
            return bank.bank_name
        except (ValueError, BankAccount.DoesNotExist):
            return value

    
# -----------Delivery Challan-------------------

class ChallanCustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = ['id','salutation', 'first_name','last_name','gst_type','gst_number','billing_street','place_of_supply','email','billing_city','billing_state','billing_pincode','billing_country']

class ChallanCompanySerializer(serializers.ModelSerializer):
    class Meta:
        model = Company
        fields = '__all__'

class ChallanItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = Items
        fields = [
            'id',
            'item_name',
            'hsn_code',
            'sac_code',
            'sales_price',
            'gst_rate',
            'igst_rate',
        ]
class ChallansItemSerializer(serializers.ModelSerializer):
    item_name = serializers.CharField(source='item.item_name', read_only=True)

    class Meta:
        model = ChallanItem
        fields = [
            'id', 'item', 'item_name', 'hsnsac', 'quantity',
            'price', 'tax', 'discount', 'total'
        ]
class ChallanSerializer(serializers.ModelSerializer):
    items = ChallansItemSerializer(source='challanitems', many=True, read_only=True)
    customer = ChallanCustomerSerializer(read_only=True)
    customer_name = serializers.SerializerMethodField()
    created_by = serializers.CharField(source='user.username', read_only=True)
    company_name = serializers.CharField(source='company.company_name', read_only=True)
    company_address = serializers.CharField(source='company.address', read_only=True)
    company_city = serializers.CharField(source='company.city', read_only=True)
    company_state = serializers.CharField(source='company.state', read_only=True)
    company_country = serializers.CharField(source='company.country', read_only=True)
    company_pincode = serializers.CharField(source='company.pincode', read_only=True)

    class Meta:
        model = DeliveryChallan
        fields = [
            'id',
            'challan_number',
            'reference_number',
            'date',
            'notes',
            'sub_total',
            'grand_total',
            'shipping_charge',
            'adjustment',
            'gst_value',
            'igst_value',
            'status',
            'file',
            'customer',
            'customer_name',
            'items',
            'created_by',
            'created_at',
            'company_name',
            'company_address',
            'company_city',
            'company_pincode',
            'company_state',
            'company_country'
        ]
    def get_customer_name(self, obj):
        if obj.customer:
            return f"{obj.customer.salutation} {obj.customer.first_name} {obj.customer.last_name}"
        return None
from .models import BankAccount

class BankAccountDropdownSerializer(serializers.ModelSerializer):
    class Meta:
        model = BankAccount
        fields = [
            'id',
            'bank_name',
            'account_number',
            'balance',
        ]
        
class SalesOrderSerializer1(serializers.ModelSerializer):
    customer = serializers.PrimaryKeyRelatedField(
        queryset=Customer.objects.all(),
        write_only=True
    )

    customer_details = CustomerSerializer(
        source="customer",
        read_only=True
    )
    company_details = CompanySerializer(
        source="company",
        read_only=True
    )

    items = SaleOrderItemSerializer(many=True, read_only=True)


    class Meta:
        model = SaleOrder
        fields = "__all__"
        
class InvoiceReportSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(
        source="customer.customer_name",
        read_only=True
    )

    date = serializers.DateField(
        source="invoice_date",
        format="%d-%m-%Y",
        read_only=True
    )

    due_date = serializers.DateField(
        source="exp_ship_date",
        format="%d-%m-%Y",
        read_only=True
    )

    invoice_amount = serializers.DecimalField(
        source="grand_total",
        max_digits=10,
        decimal_places=2,
        read_only=True
    )

    balance_amount = serializers.DecimalField(
        source="balance",
        max_digits=10,
        decimal_places=2,
        read_only=True
    )

    class Meta:
        model = Invoice
        fields = [
            "id",
            "date",
            "due_date",
            "customer_name",
            "invoice_number",
            "order_number",
            "invoice_amount",
            "balance_amount",
            "status",
        ]


class ReceiptCvrtRepeatDurationSerializer(serializers.ModelSerializer):
    class Meta:
        model = RepeatDuration
        fields = "__all__"

class ReceiptCvrtItemSerializer(serializers.ModelSerializer):
    item_name = serializers.CharField(source="item.item_name", read_only=True)

    class Meta:
        model = ReceiptNoteItem
        fields = "__all__"

    
class ReceiptCvrtSerializer(serializers.ModelSerializer):
    items = ReceiptCvrtItemSerializer(many=True)
    class Meta:
        model = ReceiptNote
        fields = ['id', 'vendor', 'date', 'note', 'file', 'sub_total', 'gst',
                 'igst', 'shipping', 'adjustment', 'grand_total', 'status', 'items' ]

class ReceiptCvrtPurchaseBillItemSerializer(serializers.ModelSerializer):

    class  Meta:
        model = PurchaseBillItem
        fields = ['item', 'hsn_sac', 'quantity', 'price', 'tax', 'discount', 'total']

class ReceiptCvrtPurchaseBillSerializer(serializers.ModelSerializer):
    items = ReceiptCvrtPurchaseBillItemSerializer(many=True)

    class Meta:
        model = PurchaseBill
        fields = "__all__"

    def to_internal_value(self, data):
        if hasattr(data, 'dict'):
            data = data.dict()
        else:
            data = data.copy()
        
        items = data.get('items')
        text = data.get('status')
        if text:
            text = text.capitalize()
            data['status'] = text

        if isinstance(items, str):
            try:
                data['items'] = json.loads(items)
            except (json.JSONDecodeError, TypeError):
                pass
        return super().to_internal_value(data)

    def create(self, validated_data):
        print("validated_data: ",validated_data)
        items_data = validated_data.pop('items')
        request_user = self.context.get('request').user
        
        receipt_note = get_object_or_404(
            ReceiptNote,
            pk=self.context["view"].kwargs.get("pk")
        )
        print("receipt_note",receipt_note)
        print("items_data",items_data)
        with transaction.atomic():

            purchase_bill = PurchaseBill.objects.create(
                created_by=request_user,
                receipt_note=receipt_note, 
                **validated_data
            )

            for item in items_data:
                PurchaseBillItem.objects.create(purchase_bill=purchase_bill, **item)

            receipt_note.convert = 'bill - ' + purchase_bill.bill_no
            receipt_note.save()

        return purchase_bill
    
class ReceiptCvrtRecBillSerializer(serializers.ModelSerializer):

    class Meta:
        model = RecurringBills
        fields = "__all__"
        read_only_fields = ["file"]

    def to_internal_value(self, data):
        if hasattr(data, 'dict'):
            data = data.dict()
        else:
            data = data.copy()
        
        items = data.get('items')
        text = data.get('status')
        if text:
            text = text.capitalize()
            data['status'] = text

        if isinstance(items, str):
            try:
                data['items'] = json.loads(items)
            except (json.JSONDecodeError, TypeError):
                pass
        return super().to_internal_value(data)

    def create(self, validated_data):
        print("validated_data: ",validated_data)
        request_user = self.context.get('request').user

        receipt_note = get_object_or_404(
            ReceiptNote,
            pk=self.context["view"].kwargs.get("pk")
        )
        print("receipt_note",receipt_note)
        validated_data["file"] = receipt_note.file

        with transaction.atomic():

            recurring_bill = RecurringBills.objects.create(
                user=request_user,
                company=request_user.company,
                receipt_note=receipt_note, 
                **validated_data
            )

            receipt_note.convert = 'recurring bill - ' + recurring_bill.recurring_bill_number
            receipt_note.save()

        return recurring_bill
    
class ManualJournalLineSerializer(serializers.ModelSerializer):
    chart = ChartOfAccountsSerializer(
        source="account",
        read_only=True
    )

    class Meta:
        model = ManualJournalLine
        fields = "__all__"


class ManualJournalSerializer(serializers.ModelSerializer):
    manuallines = ManualJournalLineSerializer(
        source="lines",
        many=True,
        read_only=True
    )

    class Meta:
        model = ManualJournal
        fields = "__all__"

