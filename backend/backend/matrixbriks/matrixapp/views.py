from django.contrib.auth import authenticate
from rest_framework.response import Response
from rest_framework.decorators import api_view
from rest_framework.authtoken.models import Token
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import permission_classes
from django.contrib.auth.hashers import make_password
from . models import*
from .serializers import *
import random
from datetime import timedelta
from django.shortcuts import get_object_or_404
from django.db import transaction
import json
from rest_framework import status


@api_view(['POST'])
def login_view(request):

    username = request.data.get('username')
    password = request.data.get('password')

    
    try:
        user_exact = User.objects.get(username=username)
    except User.DoesNotExist:
        return Response({"error": "Invalid credentials"}, status=400)

    
    user_obj = authenticate(username=user_exact.username, password=password)

    if user_obj is None:
        return Response({"error": "Invalid credentials"}, status=400)

    if not user_obj.is_active:
        return Response({"error": "Your account is blocked"}, status=403)

    token, created = Token.objects.get_or_create(user=user_obj)

    if user_obj.is_superuser:
        dashboard_url = "/admin_dashboard"
    elif user_obj.role == "Company":
        dashboard_url = "/company_dashboard"
    elif user_obj.role == "Distributor":
        dashboard_url = "/distributor_dashboard"
    elif user_obj.role == "Staff":
        dashboard_url = "/staff_dashboard"
    else:
        dashboard_url = "/"

    return Response({
        "token": token.key,
        "role": user_obj.role,
        "username": user_obj.username,
        "is_superuser": user_obj.is_superuser,
        "dashboard_url": dashboard_url
    })

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_payment_term(request):
    payment_term_duration = request.data.get("payment_term_duration")
    payment_term_type = request.data.get("payment_term_type")

   
    if not payment_term_duration or not payment_term_type:
        return Response({"error": "All fields required"}, status=400)

    try:
        duration = int(payment_term_duration)
    except ValueError:
        return Response({"error": "Duration must be a number"}, status=400)
    

    if PaymentTerms.objects.filter(
        payment_term_duration=duration,
        payment_term_type=payment_term_type
    ).exists():
        return Response(
            {"error": "Payment term already exists"},
            status=400
        )

   
    if payment_term_type == "Month":
        total_days = duration * 30
    elif payment_term_type == "Year":
        total_days = duration * 365
    else:
        return Response({"error": "Invalid term type"}, status=400)

  
    payment = PaymentTerms.objects.create(
        payment_term_duration=duration,
        payment_term_type=payment_term_type,
        days=total_days
    )

    serializer = PaymentTermsSerializer(payment)
    return Response(serializer.data, status=201)

@api_view(["GET"])

def view_payment_term(request):
    payment_terms = PaymentTerms.objects.all().order_by("-id")
    serializer = PaymentTermsSerializer(payment_terms, many=True)
    return Response(serializer.data)


@api_view(["PUT"])
@permission_classes([IsAuthenticated])
def update_payment_term(request, pk):
    try:
        payment = PaymentTerms.objects.get(pk=pk)
    except PaymentTerms.DoesNotExist:
        return Response({"error": "Not found"}, status=404)

    duration = request.data.get("payment_term_duration")
    term_type = request.data.get("payment_term_type")


    if not duration or not term_type:
        return Response({"error": "All fields required"}, status=400)

    try:
        duration = int(duration)
    except ValueError:
        return Response({"error": "Duration must be a number"}, status=400)

   
    if PaymentTerms.objects.filter(
        payment_term_duration=duration,
        payment_term_type=term_type
    ).exclude(id=pk).exists():
        return Response(
            {"error": "This payment term already exists"},
            status=400
        )

   
    if term_type == "Month":
        total_days = duration * 30
    elif term_type == "Year":
        total_days = duration * 365
    else:
        return Response({"error": "Invalid term type"}, status=400)

    
    payment.payment_term_duration = duration
    payment.payment_term_type = term_type
    payment.days = total_days
    payment.save()

    serializer = PaymentTermsSerializer(payment)
    return Response(serializer.data)


@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_payment_term(request, pk):
    try:
        payment_term = PaymentTerms.objects.get(pk=pk)
    except PaymentTerms.DoesNotExist:
        return Response({"error":"Not found"},status=404)
    payment_term.delete()
    return Response({"message":"Payment term deleted successfully"},status=200)

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def distributor_code(request):

    if request.user.role != "Distributor":
        return Response({"error": "Access denied"}, status=403)

    distributor = Distributor.objects.filter(user=request.user).first()

    if not distributor:
        return Response({"error": "Distributor not found"}, status=404)

    return Response({
        "username": request.user.username,
        "distributor_code": distributor.distributor_code,
        "status": distributor.status
    })

@api_view(["POST"])
def distributor_register(request):
    

    data = request.data

    if data.get("password") != data.get("confirm_password"):
        return Response({"error": "Passwords do not match"}, status=400)

    if User.objects.filter(username=data.get("username")).exists():
        return Response({"error": "Username already exists"}, status=400)


    user = User.objects.create(
        username=data.get("username"),
        email=data.get("email"),
        first_name=data.get("first_name"),
        last_name=data.get("last_name"),
        phone_number=data.get("phone_number"),
        role="Distributor",
        password=make_password(data.get("password")),
        is_active=False  
    )

    distributor_code = "DIST" + str(random.randint(1000, 9999))

    Distributor.objects.create(
        user=user,
        payment_term_id=data.get("payment_term"),
        distributor_code=distributor_code,
        file=request.FILES.get("file"),
        status="Pending"
    )
    admins = User.objects.filter(is_superuser=True)
    for admin in admins:
        Notification.objects.create(
            user=admin,
            message=f"New Distributor registered: {user.first_name} {user.last_name}"
        )

    return Response({"message": "Registration submitted. Wait for admin approval."}, status=201)


@api_view(["GET"])
def check_email(request):
    email = request.GET.get("email")
    exists = User.objects.filter(email=email).exists()
    return Response({"exists": exists})

@api_view(["GET"])
def check_phone(request):
    phone = request.GET.get("phone")
    exists = User.objects.filter(phone_number=phone).exists()
    return Response({"exists": exists})
        
@api_view(["GET"])
def check_username(request):
    username = request.GET.get("username")
    exists = User.objects.filter(username=username).exists()
    return Response({"exists": exists})

@api_view(["GET"])
def pending_distributors(request):
    distributors = Distributor.objects.filter(status="Pending").select_related("user", "payment_term")

    data = []

    for distributor in distributors:

 
        end_date = ""

        if distributor.payment_term:
            duration = distributor.payment_term.payment_term_duration
            term_type = distributor.payment_term.payment_term_type

            if term_type == "Month":
                total_days = duration * 30
            elif term_type == "Year":
                total_days = duration * 365
            else:
                total_days = 0

            end_date = distributor.created_at + timedelta(days=total_days)

        data.append({
            "id": distributor.id,
            "first_name": distributor.user.first_name if distributor.user else "",
            "last_name": distributor.user.last_name if distributor.user else "",
            "email": distributor.user.email if distributor.user else "",
            "phone_number": distributor.user.phone_number,
            "payment_term_type": distributor.payment_term.payment_term_type if distributor.payment_term else "",
            "payment_term_duration": distributor.payment_term.payment_term_duration if distributor.payment_term else "",
            "end_date": end_date.strftime("%d-%m-%y") if end_date else "",
            "status": distributor.status,
        })

    return Response(data)

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def approve_distributor(request, pk):
    distributor = get_object_or_404(Distributor, id=pk)

    distributor.status = "Approved"
    distributor.save()

    user = distributor.user
    user.is_active = True
    user.save()

    return Response({"message": "Distributor approved successfully"})

@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def reject_distributor(request, pk):
    distributor = get_object_or_404(Distributor, id=pk)

   
    if distributor.user:
        distributor.user.delete()
    else:
        distributor.delete()

    return Response({"message": "Distributor rejected and deleted successfully"})

@api_view(["GET"])
def all_approved_distributors(request):
    distributors = Distributor.objects.filter(status="Approved").select_related("user", "payment_term")

    data = []

    for distributor in distributors:

 
        end_date = ""

        if distributor.payment_term:
            duration = distributor.payment_term.payment_term_duration
            term_type = distributor.payment_term.payment_term_type

            if term_type == "Month":
                total_days = duration * 30
            elif term_type == "Year":
                total_days = duration * 365
            else:
                total_days = 0

            end_date = distributor.created_at + timedelta(days=total_days)

        data.append({
            "id": distributor.id,
            "first_name": distributor.user.first_name if distributor.user else "",
            "last_name": distributor.user.last_name if distributor.user else "",
            "email": distributor.user.email if distributor.user else "",
            "phone_number": distributor.user.phone_number,
            "payment_term_type": distributor.payment_term.payment_term_type if distributor.payment_term else "",
            "payment_term_duration": distributor.payment_term.payment_term_duration if distributor.payment_term else "",
            "end_date": end_date.strftime("%d-%m-%y") if end_date else "",
            "status": distributor.status,
            "is_active":distributor.user.is_active if distributor.user else False,
        })

    return Response(data)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def block_distributor(request, pk):
    distributor = get_object_or_404(Distributor, id=pk)

    if distributor.user:
        distributor.user.is_active = False
        distributor.user.save()

    return Response({"message": "Distributor blocked successfully"})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def unblock_distributor(request, pk):
    distributor = get_object_or_404(Distributor, id=pk)

    if distributor.user:
        distributor.user.is_active = True
        distributor.user.save()

    return Response({"message": "Distributor unblocked successfully"})


@api_view(["POST"])
@transaction.atomic
def company_registration(request):
    try:
        data = request.data
        registration_type = data.get("registration_type")

        distributor = None 

        user = User.objects.create(
            first_name=data.get("first_name"),
            last_name=data.get("last_name"),
            email=data.get("email"),
            username=data.get("username"),
            phone_number=data.get("phone_number"),
            role="Company",
            password=make_password(data.get("password")),
            is_active=False
        )

        payment_term = None
        if data.get("payment_term"):
            payment_term = PaymentTerms.objects.get(id=data.get("payment_term"))

        
        if registration_type == "Distributor":
            distributor = Distributor.objects.filter(
                distributor_code=data.get("distributor_code"),
                status="Approved"
            ).first()

            if not distributor:
                return Response(
                    {"error": "Invalid distributor code"},
                    status=400
                )

        company_code = "COM" + str(random.randint(1000, 9999))
        company = Company.objects.create(
            user=user,
            payment_term=payment_term,
            distributor=distributor,
            company_code=company_code,
            file=request.FILES.get("file"),
            registration_type=registration_type,
            legal_name=data.get("legal_name"),
            company_name=data.get("company_name"),
            address=data.get("address"),
            pincode=data.get("pincode"),
            city=data.get("city"),
            state=data.get("state"),
            country=data.get("country"),
            industry=data.get("industry"),
            company_type=data.get("company_type"),
            tax_pro=True if data.get("tax_pro") == "Yes" else False,
            payment_method=data.get("payment_method"),
            status="Pending"
        )

        
        modules = data.get("modules")

        if isinstance(modules, str):
            modules = json.loads(modules)

        modules = modules or {}

        CompanyModules.objects.create(
            company=company,

            item=modules.get("item_module", {}).get("Item", False),
            price_list=modules.get("item_module", {}).get("Price_list", False),
            stock_adjust=modules.get("item_module", {}).get("Stock_Adjustment", False),

            cash_in_hand=modules.get("cash_bank_module", {}).get("Cash_in_hand", False),
            offline_banking=modules.get("cash_bank_module", {}).get("Offline_Banking", False),
            upi=modules.get("cash_bank_module", {}).get("Upi", False),
            bank_holders=modules.get("cash_bank_module", {}).get("Bank_Holders", False),
            cheque=modules.get("cash_bank_module", {}).get("Cheque", False),
            loan_account=modules.get("cash_bank_module", {}).get("Loan_Account", False),
            bank_reconciliation=modules.get("cash_bank_module", {}).get("Bank_Reconciliation", False),

            customers=modules.get("sales_module", {}).get("Customers", False),
            estimate=modules.get("sales_module", {}).get("Estimate", False),
            invoice=modules.get("sales_module", {}).get("Invoice", False),
            retainer_invoice=modules.get("sales_module", {}).get("Retainer_Invoice", False),
            delivery_challan=modules.get("sales_module", {}).get("Delivery_Challan", False),
            credit_note=modules.get("sales_module", {}).get("Credit_Note", False),
            payment_received=modules.get("sales_module", {}).get("Payment_Recived", False),
            recurring_invoice=modules.get("sales_module", {}).get("Recurring_Invoice", False),
            sales_order=modules.get("sales_module", {}).get("Sales_Order", False),

            vendors=modules.get("purchase_module", {}).get("Vendors", False),
            bills=modules.get("purchase_module", {}).get("Bills", False),
            recurring_bills=modules.get("purchase_module", {}).get("Recurring_Bills", False),
            purchase_order=modules.get("purchase_module", {}).get("Purchase_Order", False),
            debit_note=modules.get("purchase_module", {}).get("Debit_Note", False),
            expenses=modules.get("purchase_module", {}).get("Expenses", False),
            payment_made=modules.get("purchase_module", {}).get("Payment_Made", False),

            eway_bill=modules.get("ewaybill_module", {}).get("E_way_Bill", False),

            chart_of_accounts=modules.get("accounting_module", {}).get("Chart_of_Accounts", False),
            manual_journal=modules.get("accounting_module", {}).get("Manual_Journal", False),
            reconcile=modules.get("accounting_module", {}).get("Reconcile", False),

            employee=modules.get("payroll_module", {}).get("Employee", False),
            employee_loan=modules.get("payroll_module", {}).get("Employee_Loan", False),
            holiday=modules.get("payroll_module", {}).get("Holiday", False),
            attendance=modules.get("payroll_module", {}).get("Attendence", False),
            salary_details=modules.get("payroll_module", {}).get("Salary_Details", False),
        )
        

        if registration_type == "Self":
            admins = User.objects.filter(is_superuser=True)

            for admin in admins:
                full_name = f"{company.user.first_name or ''} {company.user.last_name or ''}".strip()
                Notification.objects.create(
                    user=admin,
                    message=f"New Company registered: {full_name}"
                )

        if registration_type == "Distributor" and distributor:
            full_name = f"{company.user.first_name or ''} {company.user.last_name or ''}".strip()
            Notification.objects.create(
                user=distributor.user,
                message=f"New Company registered under you: {full_name}"
            )

        return Response({"message": "Registration submitted. Wait for approval."})

    except Exception as e:
        return Response({"error": str(e)}, status=400)


@api_view(["GET"])
def validate_distributor_code(request):
    code = request.GET.get("code")

    if not code:
        return Response({"valid": False})

    exists = Distributor.objects.filter(distributor_code=code, status="Approved").exists()

    return Response({"valid": exists})


@api_view(["GET"])
def admin_pending_company(request):
    company = Company.objects.filter(status="Pending",registration_type="self").select_related("user", "payment_term")

    data = []

    for company in company:

 
        end_date = ""

        if company.payment_term:
            duration = company.payment_term.payment_term_duration
            term_type = company.payment_term.payment_term_type

            if term_type == "Month":
                total_days = duration * 30
            elif term_type == "Year":
                total_days = duration * 365
            else:
                total_days = 0

            end_date = company.created_at + timedelta(days=total_days)

        data.append({
            "id": company.id,
            "first_name": company.user.first_name if company.user else "",
            "last_name": company.user.last_name if company.user else "",
            "email": company.user.email if company.user else "",
            "phone_number": company.user.phone_number,
            "payment_term_type": company.payment_term.payment_term_type if company.payment_term else "",
            "payment_term_duration": company.payment_term.payment_term_duration if company.payment_term else "",
            "end_date": end_date.strftime("%d-%m-%y") if end_date else "",
            "status": company.status,
        })

    return Response(data)

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def all_approved_admin_company(request):
    company = Company.objects.filter(status="Approved",registration_type="self").select_related("user", "payment_term")

    data = []

    for company in company:

 
        end_date = ""

        if company.payment_term:
            duration = company.payment_term.payment_term_duration
            term_type = company.payment_term.payment_term_type

            if term_type == "Month":
                total_days = duration * 30
            elif term_type == "Year":
                total_days = duration * 365
            else:
                total_days = 0

            end_date = company.created_at + timedelta(days=total_days)

        data.append({
            "id": company.id,
            "first_name": company.user.first_name if company.user else "",
            "last_name": company.user.last_name if company.user else "",
            "email": company.user.email if company.user else "",
            "phone_number": company.user.phone_number,
            "payment_term_type": company.payment_term.payment_term_type if company.payment_term else "",
            "payment_term_duration": company.payment_term.payment_term_duration if company.payment_term else "",
            "end_date": end_date.strftime("%d-%m-%y") if end_date else "",
            "status": company.status,
            "is_active":company.user.is_active if company.user else False,
        })

    return Response(data)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def approve_admin_company(request, pk):
    company = get_object_or_404(Company, id=pk)

    company.status = "Approved"
    company.save()

    user = company.user
    user.is_active = True
    user.save()

    return Response({"message": "Company approved successfully"})

@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def reject_admin_company(request, pk):
    company = get_object_or_404(Company, id=pk)

   
    if company.user:
        company.user.delete()
    else:
        company.delete()

    return Response({"message": "Company rejected and deleted successfully"})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def block_company(request, pk):
    company = get_object_or_404(Company, id=pk)

    if company.user:
        company.user.is_active = False
        company.user.save()

    return Response({"message": "Company blocked successfully"})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def unblock_company(request, pk):
    company = get_object_or_404(Company, id=pk)

    if company.user:
        company.user.is_active = True
        company.user.save()

    return Response({"message": "Company unblocked successfully"})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def distributor_pending_company(request):
   
   
    if request.user.role != "Distributor":
        return Response({"error": "Access denied"}, status=403)

   
    distributor = get_object_or_404(Distributor, user=request.user)
    

 
    companies = Company.objects.filter(
        status="Pending",
        registration_type="Distributor",
        distributor=distributor  
    ).select_related("user", "payment_term")
 
    data = []

    for company in companies:

        end_date = ""

        if company.payment_term:
            duration = company.payment_term.payment_term_duration
            term_type = company.payment_term.payment_term_type

            if term_type == "Month":
                total_days = duration * 30
            elif term_type == "Year":
                total_days = duration * 365
            else:
                total_days = 0

            end_date = company.created_at + timedelta(days=total_days)

        data.append({
            "id": company.id,
            "first_name": company.user.first_name if company.user else "",
            "last_name": company.user.last_name if company.user else "",
            "email": company.user.email if company.user else "",
            "phone_number": company.user.phone_number,
            "payment_term_type": company.payment_term.payment_term_type if company.payment_term else "",
            "payment_term_duration": company.payment_term.payment_term_duration if company.payment_term else "",
            "end_date": end_date.strftime("%d-%m-%y") if end_date else "",
            "status": company.status,
        })

    return Response(data)

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def all_approved_distributor_company(request):
    distributor = get_object_or_404(Distributor, user=request.user)
    company = Company.objects.filter(status="Approved", registration_type="Distributor",distributor=distributor).select_related("user", "payment_term")

    data = []

    for company in company:

 
        end_date = ""

        if company.payment_term:
            duration = company.payment_term.payment_term_duration
            term_type = company.payment_term.payment_term_type

            if term_type == "Month":
                total_days = duration * 30
            elif term_type == "Year":
                total_days = duration * 365
            else:
                total_days = 0

            end_date = company.created_at + timedelta(days=total_days)

        data.append({
            "id": company.id,
            "first_name": company.user.first_name if company.user else "",
            "last_name": company.user.last_name if company.user else "",
            "email": company.user.email if company.user else "",
            "phone_number": company.user.phone_number,
            "payment_term_type": company.payment_term.payment_term_type if company.payment_term else "",
            "payment_term_duration": company.payment_term.payment_term_duration if company.payment_term else "",
            "end_date": end_date.strftime("%d-%m-%y") if end_date else "",
            "status": company.status,
            "is_active":company.user.is_active if company.user else False,
        })

    return Response(data)

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def company_code(request):

    if request.user.role != "Company":
        return Response({"error": "Access denied"}, status=403)

    company = Company.objects.filter(user=request.user).first()

    if not company:
        return Response({"error": "Company not found"}, status=404)

    return Response({
        "username": request.user.username,
        "company_code": company.company_code,
        "status": company.status
    })

@api_view(["POST"])
def staff_register(request):
    

    data = request.data

    if data.get("password") != data.get("confirm_password"):
        return Response({"error": "Passwords do not match"}, status=400)

    if User.objects.filter(username=data.get("username")).exists():
        return Response({"error": "Username already exists"}, status=400)
    try:
        company=Company.objects.get(company_code=data.get("company_code"))
    except Company.DoesNotExist:
        return Response({"error": "Invalid Company Code"}, status=400)

    user = User.objects.create(
        username=data.get("username"),
        email=data.get("email"),
        first_name=data.get("first_name"),
        last_name=data.get("last_name"),
        phone_number=data.get("phone_number"),
        role="Staff",
        password=make_password(data.get("password")),
        is_active=False  
    )

    
    
    Staff.objects.create(
        user=user,
        company=company,
        file=request.FILES.get("file"),
        status="Pending"
    )
    Notification.objects.create(
        user=company.user,
        message=f"New Staff registered: {user.first_name}"
    )

    return Response({"message": "Registration submitted. Wait for Company approval."}, status=201)


@api_view(["GET"])
def validate_company_code(request):
    code = request.GET.get("code")

    if not code:
        return Response({"valid": False})

    exists = Company.objects.filter(company_code=code, status="Approved").exists()

    return Response({"valid": exists})



@api_view(["GET"])
@permission_classes([IsAuthenticated])
def pending_staff(request):
    if request.user.role != "Company":
            return Response({"error": "Access denied"}, status=403)

    
    company = get_object_or_404(Company, user=request.user)
    staff_list = Staff.objects.filter(status="Pending",company=company).select_related("user")
    
    data = []

    
    for staff in staff_list:
     data.append({
            "id": staff.id,
            "first_name": staff.user.first_name if staff.user else "",
            "last_name": staff.user.last_name if staff.user else "",
            "email": staff.user.email if staff.user else "",
            "phone_number": staff.user.phone_number,
            
            "status": staff.status,
        })

    return Response(data)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def all_approved_staff(request):
    if request.user.role != "Company":
            return Response({"error": "Access denied"}, status=403)

    
    company = get_object_or_404(Company, user=request.user)
    staff_list = Staff.objects.filter(status="Approved",company=company).select_related("user")

    data = []

    
    for staff in staff_list:
     data.append({
            "id": staff.id,
            "first_name": staff.user.first_name if staff.user else "",
            "last_name": staff.user.last_name if staff.user else "",
            "email": staff.user.email if staff.user else "",
            "phone_number": staff.user.phone_number,
            "status": staff.status,
            "is_active":staff.user.is_active if staff.user else False,
        })

    return Response(data)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def approve_staff(request, pk):
    staff = get_object_or_404(Staff, id=pk)

    staff.status = "Approved"
    staff.save()

    user = staff.user
    user.is_active = True
    user.save()

    return Response({"message": "Staff approved successfully"})

@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def reject_staff(request, pk):
    staff = get_object_or_404(Staff, id=pk)

   
    if staff.user:
        staff.user.delete()
    else:
        staff.delete()

    return Response({"message": "Staff rejected and deleted successfully"})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def block_staff(request, pk):
    staff = get_object_or_404(Staff, id=pk)

    if staff.user:
        staff.user.is_active = False
        staff.user.save()

    return Response({"message": "Staff blocked successfully"})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def unblock_staff(request, pk):
    staff = get_object_or_404(Staff, id=pk)

    if staff.user:
        staff.user.is_active = True
        staff.user.save()

    return Response({"message": "Staff unblocked successfully"})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def notifications_list(request):
    notifications = Notification.objects.filter(
        user=request.user
    ).order_by("-created_at")

    serializer = NotificationSerializer(notifications, many=True)
    return Response(serializer.data)



@api_view(["GET"])
@permission_classes([IsAuthenticated])
def unread_notification_count(request):
    count = Notification.objects.filter(
        user=request.user,
        is_read=False
    ).count()
    return Response({"count": count})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def mark_notification_read(request, pk):
    try:
        notification = Notification.objects.get(
            id=pk,
            user=request.user
        )
        notification.is_read = True
        notification.save()
        return Response({"message": "Notification marked as read"})
    except Notification.DoesNotExist:
        return Response(
            {"error": "Notification not found"},
            status=404
        )


# JJ
from django.db.models import Q
import json
from django.core.mail import EmailMessage
from rest_framework import status
from rest_framework.authentication import TokenAuthentication
from rest_framework.decorators import authentication_classes

@api_view(['GET'])
@authentication_classes([TokenAuthentication])
@permission_classes([IsAuthenticated])
def get_all_item_list(request):
    user = request.user

    if user.role == 'Company':
        try:
            company = Company.objects.get(user=user)
        except Company.DoesNotExist:
            return Response({'data': []}, status=200)
        
        items_by_company = Items.objects.filter(company=company)
        staff_users = User.objects.filter(role='Staff', company=company)
        items_by_staff = Items.objects.filter(user__in=staff_users)
        item_list = (items_by_company | items_by_staff).distinct()

    elif user.role == 'Staff':
        try:
            staff_profile = Staff.objects.get(user=user)
            company = staff_profile.company
        except Staff.DoesNotExist:
            company = None

        items_by_staff = Items.objects.filter(user=user)

        if company:
            items_by_company = Items.objects.filter(company=company)
        else:
            items_by_company = Items.objects.none()  # FIXED here

        item_list = (items_by_staff | items_by_company).distinct()

    else:
        item_list = Items.objects.none()

    serializer = ItemSerializer(item_list, many=True)
    return Response({'data': serializer.data}, status=200)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_all_price_list(request):
    user = request.user

    staff = Staff.objects.filter(user = user).first()

    if staff:
        company = staff.company

        price_lists = PriceList.objects.filter(
            Q(user = user) | Q(user__company = company)
        )
    else:
        company = Company.objects.filter(user = user).first()
        price_lists = PriceList.objects.filter(
            Q(user=user) | Q(user__staff__company = company)
        )
    serializers = PriceListSerializer(price_lists, many = True)
    return Response({'data': serializers.data}, status=status.HTTP_200_OK)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_all_company(request):
    user = request.user
    company = Company.objects.filter(user=user)
    serializers = CompanySerializer(company, many = True)
    return Response({'data': serializers.data}, status=status.HTTP_200_OK)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_price_list(request):
    try:
        data = request.data
        items = data.get('item_data', [])
        
        print('Incoming Data:', data)
        print('Incoming Items:', items)

        price_lists = PriceList.objects.create(
            user = request.user,
            price_name = data.get('price_name'),
            type = data.get('type'),
            tax_preference = data.get('tax_preference'),
            description = data.get('description'),
            percentage_value = data.get('percentage_value'),
            percentage_type = data.get('percentage_type'),
            round_off = data.get('round_off'),
            currency = data.get('currency'),
            status = data.get('status',True),
            item_data = items
        )
        print('Type', data.get('type'))


        item_names = []
        standard_rates = []
        custom_rates = []

        for item in items:
            item_names.append(item.get('item_name'))
            
            if data.get('type') == 'Sales':
                standard_rates.append(item.get('sales_price'))
            else:
                standard_rates.append(item.get('purchase_price'))
            custom_rates.append(item.get('custom_rate'))

        price_lists.item_details = json.dumps(item_names)
        price_lists.standard_rate = json.dumps(standard_rates)
        price_lists.custom_rate = json.dumps(custom_rates)

        price_lists.save()

        PriceListHistory.objects.create(
            price_list=price_lists,
            action='Created',
            user=request.user,
        )

        return Response(
            {'message':'Price List Created Successfully'},
            status=status.HTTP_201_CREATED
        )
    except Exception as e:
        print('error', str(e))
        return Response(
            {'error':str(e)},
            status=status.HTTP_400_BAD_REQUEST
        )
    
@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def update_price_list(request,id):
    try:
        price_list = PriceList.objects.get(id=id)
        print('Price List found:', price_list.id)
    except PriceList.DoesNotExist:
        return Response(
            {'error':'Price List not found'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    serializers = PriceListSerializer(price_list, data=request.data, partial=True)
    if serializers.is_valid():
        serializers.save(updated_by = request.user)
        return Response(
            {'data': serializers.data},
            status=status.HTTP_200_OK
        )
    return Response(
        {'error':serializers.errors},
        status=status.HTTP_400_BAD_REQUEST
    )

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_price_list(request,id):
    try:
        price_list = PriceList.objects.get(id=id)
    except PriceList.DoesNotExist:
        return Response(
            {'error':'rice List not found'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    serializers = PriceListSerializer(price_list)
    return Response(
        {'data':serializers.data},
        status=status.HTTP_200_OK
    )

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_price_list(request,id):
    try:
        price_list = PriceList.objects.get(id=id)
        price_list.delete()
        return Response(
            {'message':'Selected Price List deleted successfully'},
            status=status.HTTP_200_OK
        )
    except PriceList.DoesNotExist:
        return Response(
            {'error':'Selected Price List not found'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def update_status(request, id):
    try:
        price_list = PriceList.objects.get(id = id)
    except PriceList.DoesNotExist:
        return Response(
            {'error':'Selected Price List not found'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    if price_list.status:
        price_list.status = False
    else:
        price_list.status = True
    
    price_list.save()
    return Response(
        {
            'message':'Price List Status updated successfully',
            'status':price_list.status
        },
        status=status.HTTP_200_OK
    )

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def share_via_email(request):
    emails = request.POST.getlist('emails')
    description = request.POST.get('description','')
    file = request.FILES.get('file')

    if not emails:
        return Response(
            {'error':'No Emails provided'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    email_list = [e.strip() for e in emails if e.strip()]

    email = EmailMessage(
        subject = 'Price List Overview',
        body = description,
        from_email = 'your_email@gmail.com',
        to = email_list
    )

    if file:
        email.attach(file.name, file.read(), file.content_type)

    try:
        email.send()
        return Response(
            {'success':'Email Sent!'},
            status=status.HTTP_200_OK
        )
    except Exception as e:
        return Response(
            {'error':str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
    
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_all_comments(request, id):
    try:
        comments = PriceListComment.objects.filter(price_list_id = id)

        serializers = PriceListCommentSerializer(comments, many = True)
        return Response(
            {'data':serializers.data},
            status=status.HTTP_200_OK
        )
    except Exception as e:
        return Response(
            {'error':str(e)},
            status=status.HTTP_400_BAD_REQUEST
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_comments(request, id):
    try:
        comment_text = request.data.get('comment')
        price_list = request.data.get('price_list')

        if not comment_text:
            return Response(
                {'error':'Comment is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        comment = PriceListComment.objects.create(
            price_list_id = price_list,
            comment = comment_text,
            user = request.user
        )

        return Response(
            {'success':'Comment added successfully'},
            status=status.HTTP_201_CREATED
        )
    
    except Exception as e:
        print('Error:', str(e))
        return Response(
            {'error':str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
    
@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_comment_list(request, id):
    try:
        comments = PriceListComment.objects.get(id=id)
        comments.delete()
        return Response(
            {'message': 'Comment with id ${id} is deleted Successfully'},
            status=status.HTTP_200_OK
        )
    except PriceListComment.DoesNotExist:
        return Response(
            {'error':'Comment with id ${id} not found'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_history(request,id):
    try:
        price_list = PriceList.objects.get(id = id)
        action = request.data.get('action','Edited')

        history = PriceListHistory.objects.create(
            price_list=price_list,
            action=action,
            user=request.user
        )

        return Response({
            'message':'History created successfully'
        }, status=status.HTTP_201_CREATED)
    
    except PriceList.DoesNotExist:
        return Response(
            {'error':'Price List History not found'},
            status=status.HTTP_404_NOT_FOUND
        )
    
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_all_history(request, id):
    try:
        history = PriceListHistory.objects.filter(price_list_id = id)

        serializers = PriceListHistorySerializer(history, many = True)
        return Response(
            {'data':serializers.data},
            status=status.HTTP_200_OK
        )
    except Exception as e:
        return Response(
            {'error':str(e)},
            status=status.HTTP_400_BAD_REQUEST
        )

# 31/03/2026
from django.utils.dateparse import parse_date
from django.utils.timezone import make_aware
from datetime import datetime

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_all_invoice(request):
    user = request.user

    staff = Staff.objects.filter(user = user).first()

    if staff:
        company = staff.company

        invoice_lists = Invoice.objects.filter(
            Q(user = user) | Q(user__company = company)
        )
    else:
        company = Company.objects.filter(user = user).first()
        invoice_lists = Invoice.objects.filter(
            Q(user=user) | Q(user__staff__company = company)
        )
    serializers = InvoiceSerializer(invoice_lists, many = True)
    return Response({'data': serializers.data}, status=status.HTTP_200_OK)

# 14/4/2026
import re

# 16/04/2026
def generate_invoice_number(company):
    last_invoice = (
        Invoice.objects
        .select_for_update()
        .filter(company=company)
        .order_by('-created_at')
        .first()
    )

    if not last_invoice or not last_invoice.invoice_number:
        return None  # first invoice must come from frontend

    match = re.match(r"([A-Za-z][A-Za-z\-]*)(\d+)$", last_invoice.invoice_number)

    if not match:
        return last_invoice.invoice_number + '1'

    prefix = match.group(1)
    number_part = match.group(2)

    new_number = int(number_part) + 1

    padded_number = str(new_number).zfill(len(number_part))

    return f"{prefix}{padded_number}"

def generate_reference_number(company):
    last_ref = (
        Invoice.objects
        .select_for_update()
        .filter(company=company)
        .order_by('-id')
        .first()
    )

    if not last_ref or not last_ref.reference_number:
        return "1"

    try:
        return str(int(last_ref.reference_number) + 1)
    except:
        return "1"

def validate_invoice_number(data, total_invoices):
    errors = {}

    invoice_number = data.get('invoice_number')
    if invoice_number:
        if not re.match(r'^[A-Za-z][A-Za-z0-9\-]*\d+$',invoice_number):
            errors['invoice_number'] = 'Invoice must start with a letter and end with number'

    if total_invoices == 0:
        if not invoice_number:
            errors['invoice_number'] = 'First invoice number is required'
        elif not invoice_number.endswith('1'):
            errors['invoice_number'] = 'First invoice number must end with 1 (e.g. INV-0001)'

    return errors

# 16/04/2026

def generate_order_number(company):
    last_order = (
        Invoice.objects
        .filter(company=company)
        .order_by('-created_at')
        .first()
    )

    if not last_order or not last_order.order_number:
        return "1"

    try:
        return str(int(last_order.order_number) + 1)
    except:
        return "1"
        
from decimal import Decimal

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_invoice(request):
    try:
        data = request.data

        # ----------------------------
        # GET COMPANY
        # ----------------------------
        company = None

        if request.user.role == 'Company':
            company = Company.objects.filter(user=request.user).first()

        elif request.user.role == 'Staff':
            staff = Staff.objects.filter(user=request.user).first()
            if staff:
                company = staff.company

        if not company:
            return Response({'error': 'Company not found'}, status=400)

        with transaction.atomic():

            total_invoices = Invoice.objects.filter(company=company).count()

            # ----------------------------
            # VALIDATION
            # ----------------------------
            errors = validate_invoice_number(data, total_invoices)
            if errors:
                return Response({'errors': errors}, status=400)

            # ----------------------------
            # INVOICE NUMBER
            # ----------------------------
            if total_invoices == 0:
                invoice_number = data.get('invoice_number')
            else:
                invoice_number = generate_invoice_number(company)

                if not invoice_number:
                    return Response(
                        {"error": "Invalid invoice sequence"},
                        status=400
                    )

            # ----------------------------
            # AUTO NUMBERS
            # ----------------------------
            reference_number = generate_reference_number(company)

            # ----------------------------
            # DATE
            # ----------------------------
            invoice_date = data.get('invoice_date')

            if invoice_date:
                invoice_date = make_aware(
                    datetime.strptime(invoice_date, "%Y-%m-%d")
                )

            payment_terms = PaymentTerms.objects.get(id=data.get('payment_terms'))

            exp_ship_date = (
                invoice_date + timedelta(days=payment_terms.days)
                if invoice_date and payment_terms.days else None
            )

            # ----------------------------
            # DECIMAL SAFE
            # ----------------------------
            def to_decimal(val):
                try:
                    return Decimal(str(val))
                except:
                    return Decimal('0.00')

            sub_total = to_decimal(data.get('sub_total'))
            gst = to_decimal(data.get('gst'))
            igst = to_decimal(data.get('igst'))
            csgt = to_decimal(data.get('csgt'))
            sgst = to_decimal(data.get('sgst'))

            shipping_charge = to_decimal(data.get('shipping_charge'))
            adjustment = to_decimal(data.get('adjustment'))
            adv_paid = to_decimal(data.get('adv_paid'))

            grand_total = sub_total + gst + igst + csgt + sgst + shipping_charge - adjustment
            balance = grand_total - adv_paid

            # ----------------------------
            # ITEMS
            # ----------------------------
            items = data.get('items')

            if isinstance(items, str):
                items = json.loads(items)

            if not items:
                return Response({"error": "Items required"}, status=400)

            # ----------------------------
            # CREATE
            # ----------------------------
            invoice = Invoice.objects.create(
                company=company,
                user=request.user,

                customer_id=data.get('customer_id'),
                email=data.get('email'),
                place_of_supply=data.get('place_of_supply'),
                gst_type=data.get('gst_type'),
                gst_number=data.get('gst_number'),
                billing_address=data.get('billing_address'),

                payment_terms_id=data.get('payment_terms'),
                exp_ship_date=data.get('exp_ship_date'),

                invoice_number=invoice_number,
                reference_number=reference_number,
                order_number=data.get('order_number'),

                payment_methods=data.get('payment_methods'),
                items=items,
                note=data.get('note'),
                file=request.FILES.get('file'),

                sub_total=sub_total,
                gst=gst,
                igst=igst,
                csgt=csgt,
                sgst=sgst,

                shipping_charge=shipping_charge,
                adjustment=adjustment,
                adv_paid=adv_paid,

                grand_total=grand_total,
                balance=balance,

                status=data.get('status'),
            )

        # ----------------------------
        # HISTORY
        # ----------------------------
        InvoiceHistory.objects.create(
            invoice_list=invoice,
            action='Created',
            user=request.user,
        )

        return Response({
            "message": "Invoice Created",
            "invoice_number": invoice.invoice_number,
            "reference_number": invoice.reference_number
        }, status=status.HTTP_201_CREATED)

    except Exception as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)
# 16/04/2026

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_invoice_count(request):
    try:
        company = None

        if request.user.role == 'Company':
            company = Company.objects.filter(user=request.user).first()
        elif request.user.role == 'Staff':
            staff = Staff.objects.filter(user=request.user).first()
            if staff:
                company = staff.company
        if not company:
            return Response(
                {'error':'Company not found'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        count=Invoice.objects.filter(company=company).count()
        return Response(
            {'count':count},
            status=status.HTTP_200_OK
        )
    except Exception as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_400_BAD_REQUEST
        )

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_next_invoice_number(request):
    try:
        company = None

        if request.user.role == 'Company':
            company = Company.objects.filter(user=request.user).first()

        elif request.user.role == 'Staff':
            staff = Staff.objects.filter(user=request.user).first()
            if staff:
                company = staff.company

        if not company:
            return Response({'error': 'Company not found'}, status=status.HTTP_400_BAD_REQUEST)
        
        with transaction.atomic():
            invoice_number = generate_invoice_number(company)
            reference_number = generate_reference_number(company)
        return Response({
            'invoice_number': invoice_number,
            'reference_number': reference_number
        })

    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
            # 16.04.2026
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_customers(request):
    user = request.user
    customers = Customer.objects.none()  # default empty queryset

    try:
        if user.role == 'Company':
            company = Company.objects.filter(user=user).first()
            if company:
                customers = Customer.objects.filter(
                    Q(user=user) | Q(user__staff__company=company)
                ).distinct()
        elif user.role == 'Staff':
            staff = Staff.objects.filter(user=user).first()
            if staff and staff.company:
                customers = Customer.objects.filter(
                    Q(user=user) | Q(user=staff.company.user)
                ).distinct()
        else:
            # Other roles
            customers = Customer.objects.filter(user=user)
        
        # Serialize and return
        serializer = CustomerSerializer(customers, many=True)
        return Response({'data': serializer.data}, status=status.HTTP_200_OK)

    except Exception as e:
        # Log the actual exception for debugging
        print('Error in get_customers:', e)
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def check_fields(request):
    field = request.data.get('field')
    value = request.data.get('value')
    customer_id = request.data.get('customer_id')

    allowed_fields = ['email', 'mobile', 'gst_number', 'pan_number']

    if field not in allowed_fields:
        return Response(
            {'error':'Invalid fields'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    customer = Customer.objects.all()

    if customer_id:
        customer = customer.exclude(id = customer_id)

    value = value.strip().upper()

    lookup = f'{field}__iexact'    
    exists = customer.filter(**{lookup: value}).exists()

    return Response({
        'field':field,
        'exists':exists
    })

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_customer(request):
    try:
        user = request.user
        data = request.data

        # ✅ Get company
        company = None

        if user.role == 'Company':
            company = Company.objects.filter(user=user).first()

        elif user.role == 'Staff':
            staff = Staff.objects.filter(user=user).first()
            if staff:
                company = staff.company

        if not company:
            return Response({'error': 'Company not found'}, status=400)

        # ✅ SAFE numeric conversion
        def to_float(value, default=0):
            try:
                return float(value)
            except (TypeError, ValueError):
                return default

        opening_balance = to_float(data.get('opening_balance'))
        credit_limit = to_float(data.get('credit_limit'))
        balance = to_float(data.get('balance'))

        # ✅ SAFE payment term handling
        payment_term = None
        payment_term_id = data.get('payment_term')

        if payment_term_id not in [None, '', 'null']:
            try:
                payment_term = PaymentTerms.objects.get(id=payment_term_id)
            except PaymentTerms.DoesNotExist:
                return Response({'error': 'Invalid payment term'}, status=400)

        # ✅ CREATE CUSTOMER (🔥 FIX HERE)
        customer = Customer.objects.create(
            user=user,                 # ✅ ADD THIS
            company=company,           # ✅ ADD THIS

            salutation=data.get('salutation'),
            first_name=data.get('first_name'),
            last_name=data.get('last_name'),
            company_name=data.get('company_name'),
            location=data.get('location'),
            place_of_supply=data.get('place_of_supply'),
            gst_type=data.get('gst_type'),
            gst_number=data.get('gst_number'),
            pan_number=data.get('pan_number'),
            opening_balance=opening_balance,
            balance_type=data.get('balance_type'),
            credit_limit=credit_limit,
            balance=balance,
            payment_term=payment_term,
            email=data.get('email'),
            mobile=data.get('mobile'),
            website=data.get('website'),
            billing_street=data.get('billing_street'),
            billing_city=data.get('billing_city'),
            billing_state=data.get('billing_state'),
            billing_pincode=data.get('billing_pincode'),
            billing_country=data.get('billing_country'),
            shipping_street=data.get('shipping_street'),
            shipping_city=data.get('shipping_city'),
            shipping_state=data.get('shipping_state'),
            shipping_pincode=data.get('shipping_pincode'),
            shipping_country=data.get('shipping_country'),
        )

        serializers = CustomersSerializer(customer)
        return Response(
            {
                'message': 'Customer created successfully',
                'data':serializers.data
            }, 
            status=status.HTTP_201_CREATED)

    except Exception as e:
        import traceback
        print(traceback.format_exc())

        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_offline_banking(request):
    user = request.user
    bank = BankAccount.objects.none()

    try:
        if user.role == 'Company':
            company = Company.objects.filter(user=user).first()
            if company:
                company_banks=BankAccount.objects.filter(company=company)
                staff_banks=BankAccount.objects.filter(staff__company=company)
                bank = (company_banks | staff_banks).distinct()

        elif user.role == 'Staff':
            staff = Staff.objects.filter(user=user).first()
            if staff and staff.company:
                staff_banks=BankAccount.objects.filter(staff=staff)
                company_banks=BankAccount.objects.filter(company=staff.company)
                bank = (staff_banks | company_banks).distinct()

        else:
            bank = BankAccount.objects.filter(
                Q(company__user=user) | Q(staff__user=user)
            )

        print('Bank count:', bank.count())

        serializers = BankAccountSerializers(bank, many=True)
        return Response(
            {'data':serializers.data},
            status=status.HTTP_200_OK
        )
        
    except Exception as e:
        print('Error while fetching bank account:', e)
        return Response(
            {'error':str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_company_profile(request):
    user = request.user

    try:
        company = None
        staff = Staff.objects.select_related('company').filter(user=user).first()
        
        company = staff.company if staff else None

        if not company:
            company = Company.objects.filter(user=user).first()

        if not company:
            return Response(
                {'error':'Company not found'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        serializers = CompanySerializer(company)

        return Response(
            {'data':serializers.data},
            status=status.HTTP_200_OK
        )
    except Exception as e:
        return Response(
            {'error':str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

    
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_single_invoice(request,id):
    try:
        single_invoice = Invoice.objects.get(id=id)
    except Invoice.DoesNotExist:
        return Response(
            {'error':'Invoice with id ${id} not found'},
            status=status.HTTP_400_BAD_REQUEST
        )
        
    serializers = InvoiceSerializer(single_invoice)
    return Response(
        {'data':serializers.data},
        status=status.HTTP_200_OK
    )

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_invoice(request, id):
    try:
        invoice = Invoice.objects.get(id=id)
        invoice.delete()
        return Response(
            {'message':'Selected invoice deleted successfully'},
            status=status.HTTP_200_OK
        )
    except Invoice.DoesNotExist:
        return Response(
            {'error':'Selected Invoice not found'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_all_invoice_comments(request, id):
    try:
        invoice_comments = InvoiceComment.objects.filter(invoice_list_id = id)

        serializers = InvoiceCommentSerializer(invoice_comments, many = True)
        return Response(
            {'data':serializers.data},
            status=status.HTTP_200_OK
        )
    except Exception as e:
        return Response(
            {'error':str(e)},
            status=status.HTTP_400_BAD_REQUEST
        )

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_invoice_comments(request, id):
    try:
        comment_text = request.data.get('comment')
        invoice_list = request.data.get('invoice_list')

        if not comment_text:
            return Response(
                {'error':'Comment is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        comment = InvoiceComment.objects.create(
            invoice_list_id = invoice_list,
            comment = comment_text,
            user = request.user
        )

        return Response(
            {'success':'Comment added successfully'},
            status=status.HTTP_201_CREATED
        )
    
    except Exception as e:
        print('Error:', str(e))
        return Response(
            {'error':str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_invoice_comment(request, id):
    try:
        comments = InvoiceComment.objects.get(id=id)
        comments.delete()
        return Response(
            {'message': 'Comment with id ${id} is deleted Successfully'},
            status=status.HTTP_200_OK
        )
    except InvoiceComment.DoesNotExist:
        return Response(
            {'error':'Comment with id ${id} not found'},
            status=status.HTTP_400_BAD_REQUEST
        )

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_invoice_history(request,id):
    try:
        invoice_history = Invoice.objects.get(id=id)
        action = request.data.get('action','Edited')

        history = InvoiceHistory.objects.create(
            invoice_list=invoice_history,
            action=action,
            user=request.user
        )

        return Response(
            {'message':'History created successfully'},
            status=status.HTTP_201_CREATED
        )
    
    except Invoice.DoesNotExist:
        return Response(
            {'error':'Invoice History not found'},
            status=status.HTTP_404_NOT_FOUND
        )
    
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_all_invoice_history(request,id):
    try:
        invoice_history = InvoiceHistory.objects.filter(invoice_list_id = id)

        serializers = InvoiceHistorySerializer(invoice_history, many=True)
        return Response(
            {'data':serializers.data},
            status=status.HTTP_200_OK
        )
    
    except Exception as e:
        return Response(
            {'error':str(e)},
            status=status.HTTP_400_BAD_REQUEST
        )
    
@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def update_invoice(request, id):
    try:
        update_invoice = Invoice.objects.get(id=id)
        print('Invoice found:', update_invoice.id)
    except Invoice.DoesNotExist:
        return Response(
            {'error': 'Invoice not found'},
            status=status.HTTP_400_BAD_REQUEST
        )

    # 🔥 convert to normal dict
    data = request.data.dict()

    items = request.data.get('items')

    # 🔥 handle list/string
    if isinstance(items, list):
        items = items[0]

    if isinstance(items, str):
        try:
            data['items'] = json.loads(items)
        except:
            return Response({'error': 'Invalid items format'}, status=400)

    serializer = InvoiceSerializer(update_invoice, data=data, partial=True)

    if serializer.is_valid():
        serializer.save(updated_by=request.user)
        return Response(
            {'data': serializer.data},
            status=status.HTTP_200_OK
        )

    print("Serializer errors:", serializer.errors)  # 👈 debug
    return Response(
        {'error': serializer.errors},
        status=status.HTTP_400_BAD_REQUEST
    )

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_all_recurring_bill(request):
    user = request.user

    staff = Staff.objects.filter(user = user).first()

    if staff:
        company = staff.company

        recurring_bills = RecurringBills.objects.filter(
            Q(user = user) | Q(user__company = company)
        )
    else:
        company = Company.objects.filter(user = user).first()
        recurring_bills = RecurringBills.objects.filter(
            Q(user=user) | Q(user__staff__company = company)
        )
    serializers = RecurringBillsSerializer(recurring_bills, many = True)
    return Response({'data': serializers.data}, status=status.HTTP_200_OK)

def generate_recurring_bill_number(company):
    last_recurring_bill = (RecurringBills.objects.select_for_update().filter(company=company).order_by('-created_at').first())

    if not last_recurring_bill or not last_recurring_bill.recurring_bill_number:
        return None
    
    match = re.match(r"([A-Za-z][A-Za-z\-]*)(\d+)$", last_recurring_bill.recurring_bill_number)

    if not match:
        return None
    
    prefix = match.group(1)
    number_part = match.group(2)

    new_number = int(number_part) + 1

    padded_number = str(new_number).zfill(len(number_part))
    return f"{prefix}{padded_number}"

def generate_recurbill_reference_number(company):
    last_reference = (RecurringBills.objects.select_for_update().filter(company=company).order_by('-id').first())

    if not last_reference or not last_reference.reference_number:
        return "1"
    
    try:
        return str(int(last_reference.reference_number) + 1)
    except:
        return '1'
    
def validate_recurring_bill_number(data, total_recurring_bill):
    errors = {}

    recurring_bill_number = data.get('recurring_bill_number')
    if recurring_bill_number:
        if not re.match(r'^[A-Za-z][A-Za-z0-9\-]*\d+$',recurring_bill_number):
            errors['recurring_bill_number'] = 'Recurring Bill must start with a letter and end with number'
            
    if total_recurring_bill == 0:
        if not recurring_bill_number:
            errors['recurring_bill_number'] = 'First Recurring Bill number is required'
        elif not recurring_bill_number.endswith('1'):
            errors['recurring_bill_number'] = 'First recurring bill number must end with 1 (e.g RECU-0001)'

    return errors

def generate_recurbill_order_number(company):
    last_order=(RecurringBills.objects.filter(company=company).order_by('created_by').first())

    if not last_order or not last_order.order_number:
        return '1'
    
    try:
        return str(int(last_order.order_number) + 1)
    except:
        return '1'

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_recurring_bill(request):
    try:
        data = request.data
        
        # ----------------------------
        # GET COMPANY
        # ----------------------------
        company = None

        if request.user.role == 'Company':
            company = Company.objects.filter(user = request.user).first()

        elif request.user.role == 'Staff':
            staff = Staff.objects.filter(user=request.user).first()
            if staff:
                company=staff.company

        if not company:
            return Response({'error':'Company not found'})
        
        with transaction.atomic():
            total_recurring_bill=RecurringBills.objects.filter(company=company).count()
            
            # ----------------------------
            # VALIDATION
            # ----------------------------

            errors = validate_recurring_bill_number(data, total_recurring_bill)
            if errors:
                return Response({'errors':errors}, status=status.HTTP_400_BAD_REQUEST)
            
            # ----------------------------
            # RCURRING BILL NUMBER
            # ----------------------------
            if total_recurring_bill == 0:
                recurring_bill_number = data.get('recurring_bill_number')
            else:
                recurring_bill_number = generate_recurring_bill_number(company)

                if not recurring_bill_number:
                    return Response(
                        {'error':'Invalid Recurring Number sequence'},
                        status=status.HTTP_400_BAD_REQUEST
                    )
                
            # ----------------------------
            # AUTO NUMBERS
            # ----------------------------
            reference_number = generate_recurbill_reference_number(company)

            # ----------------------------
            # DATE
            # ----------------------------
            recurring_bill_date = data.get('recurring_bill_date')
            print('recurring bill date:', recurring_bill_date)

            if recurring_bill_date:
                try:
                    recurring_bill_date = make_aware(datetime.strptime(recurring_bill_date, "%Y-%m-%d"))
                except Exception as e:
                    print('Data prase error:', e)
                    recurring_bill_date = None
            print('Final Date:', recurring_bill_date)

            payment_terms = PaymentTerms.objects.get(id=data.get('payment_terms'))
            
            exp_ship_date = (
                recurring_bill_date + timedelta(days=payment_terms.days)
                if recurring_bill_date and payment_terms.days else None
            )

            # ----------------------------
            # DECIMAL SAFE
            # ----------------------------
            def to_decimal(val):
                try:
                    return Decimal(str(val))
                except:
                    return Decimal('0.00')
            sub_total = to_decimal(data.get('sub_total'))
            gst = to_decimal(data.get('gst'))
            igst = to_decimal(data.get('igst'))

            shipping_charge = to_decimal(data.get('shipping_charge'))
            adjustment = to_decimal(data.get('adjustment'))
            adv_paid = to_decimal(data.get('adv_paid'))

            grand_total = sub_total + gst + igst + shipping_charge - adjustment
            balance = grand_total - adv_paid

            # ----------------------------
            # ITEMS
            # ----------------------------
            items = data.get('items')

            if isinstance(items, str):
                items = json.loads(items)

            if not items:
                return Response({"error": "Items required"}, status=400)

            # ----------------------------
            # CREATE
            # ----------------------------
            recurring_bill = RecurringBills.objects.create(
                company=company,
                user=request.user,

                customer_id=data.get('customer_id'),
                email=data.get('email'),
                place_of_supply=data.get('place_of_supply'),
                gst_type=data.get('gst_type'),
                gst_number=data.get('gst_number'),
                billing_address=data.get('billing_address'),

                vendor_id=data.get('vendor_id'),
                vendor_email=data.get('vendor_email'),
                vendor_place_of_supply=data.get('vendor_place_of_supply'),
                vendor_gst_type=data.get('vendor_gst_type'),
                vendor_gst_number=data.get('vendor_gst_number'),
                vendor_billing_address=data.get('vendor_billing_address'),

                payment_terms_id=data.get('payment_terms'),
                profile_name=data.get('profile_name'),
                repeat_duration_id=data.get('repeat_duration'),
                
                recurring_bill_date=recurring_bill_date,
                exp_ship_date=exp_ship_date,
                recurring_bill_number=recurring_bill_number,
                reference_number=reference_number,
                order_number=data.get('order_number'),
                
                payment_methods=data.get('payment_methods'),
                note=data.get('note'),
                file=request.FILES.get('file'),
                items=items,

                sub_total=sub_total,
                gst=gst,
                igst=igst,

                shipping_charge=shipping_charge,
                adjustment=adjustment,
                adv_paid=adv_paid,
                grand_total=grand_total,
                balance=balance,

                status=data.get('status'),
            )

        # ----------------------------
        # HISTORY
        # ----------------------------
        RecurringBillsHistory.objects.create(
            recurring_bills=recurring_bill,
            action='Created',
            user=request.user,
        )

        return Response({
            'message':'Recurring Bill Created',
            'recurring_bill_number':recurring_bill.recurring_bill_number,
            'referece_number':recurring_bill.reference_number
        }, status=status.HTTP_201_CREATED)
    
    except Exception as e:
        return Response({'error':str(e)}, status=status.HTTP_400_BAD_REQUEST)
    
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_recurring_bill_count(request):
    try:
        company=None

        if request.user.role == 'Company':
            company=Company.objects.filter(user=request.user).first()
        elif request.user.role == 'Staff':
            staff=Staff.objects.filter(user=request.user).first()
            if staff:
                company=staff.company
        if not company:
            return Response(
                {'error':'Company not found'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        count=RecurringBills.objects.filter(company=company).count()
        return Response(
            {'count':count},
            status=status.HTTP_200_OK
        )
    except Exception as e:
        return Response(
            {'error':str(e)},
            status=status.HTTP_400_BAD_REQUEST
        )
    
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_next_recurring_bill_number(request):
    try:
        company=None

        if request.user.role == 'Company':
            company = Company.objects.filter(user=request.user).first()

        elif request.user.role == 'Staff':
            staff = Staff.objects.filter(user=request.user).first()
            if staff:
                company = staff.company

        if not company:
            return Response({'error': 'Company not found'}, status=status.HTTP_400_BAD_REQUEST)
        
        with transaction.atomic():
            recurring_bill_number = generate_recurring_bill_number(company)
            reference_number = generate_recurbill_reference_number(company)
        return Response({
            'recurring_bill_number': recurring_bill_number,
            'reference_number': reference_number
        })

    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_recubill_vendors(request):
    user = request.user
    vendors = Vendor.objects.none()

    try:
        if user.role == 'Company':
            company=Company.objects.filter(user=user).first()
            if company:
                vendors=Vendor.objects.filter(
                    Q(user=user) | Q(user__staff__company=company)
                ).distinct()

        elif user.role == 'Staff':
            staff=Staff.objects.filter(user=user).first()
            if staff and staff.company:
                vendors=Vendor.objects.filter(
                    Q(user=user) | Q(user=staff.company.user)
                ).distinct()
            
        else:
            vendors=Vendor.objects.filter(user=user)
        
        serializers=VendorSerializer(vendors, many=True)
        return Response({'data':serializers.data},status=status.HTTP_200_OK)
        
    except Exception as e:
        print('Error in getting vendors:', e)
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_vendor(request):
    try:
        user=request.user
        data=request.data

        # ✅ Get company
        company = None

        if user.role == 'Company':
            company = Company.objects.filter(user=user).first()

        elif user.role == 'Staff':
            staff = Staff.objects.filter(user=user).first()
            if staff:
                company = staff.company

        if not company:
            return Response({'error': 'Company not found'}, status=400)

        # ✅ SAFE numeric conversion
        def to_float(value, default=0):
            try:
                return float(value)
            except (TypeError, ValueError):
                return default

        opening_balance = to_float(data.get('opening_balance'))
        credit_limit = to_float(data.get('credit_limit'))
        balance = to_float(data.get('balance'))

        # ✅ SAFE payment term handling
        payment_term = None
        payment_term_id = data.get('payment_term')

        if payment_term_id not in [None, '', 'null']:
            try:
                payment_term = PaymentTerms.objects.get(id=payment_term_id)
            except PaymentTerms.DoesNotExist:
                return Response({'error': 'Invalid payment term'}, status=400)

        vendor = Vendor.objects.create(
            user=user,                 # ✅ ADD THIS
            company=company,           # ✅ ADD THIS

            title=data.get('title'),
            first_name=data.get('first_name'),
            last_name=data.get('last_name'),
            company_name=data.get('company_name'),
            location=data.get('location'),
            email=data.get('email'),
            website=data.get('website'),
            phone_number=data.get('phone_number'),
            place_of_supply=data.get('place_of_supply'),
            gst_type=data.get('gst_type'),
            gst_number=data.get('gst_number'),
            pan_number=data.get('pan_number'),
            currency=data.get('currency'),
            opening_balance=opening_balance,
            balance_type=data.get('balance_type'),
            credit_limit=credit_limit,
            balance=balance,
            payment_term=payment_term,
            billing_street=data.get('billing_street'),
            billing_city=data.get('billing_city'),
            billing_state=data.get('billing_state'),
            billing_pin=data.get('billing_pin'),
            billing_country=data.get('billing_country'),
            shipping_street=data.get('shipping_street'),
            shipping_city=data.get('shipping_city'),
            shipping_state=data.get('shipping_state'),
            shipping_pin=data.get('shipping_pin'),
            shipping_country=data.get('shipping_country'),
        )

        serializers = VendorSerializer(vendor)
        return Response(
            {
                'message': 'Vendor created successfully',
                'data':serializers.data
            }, 
            status=status.HTTP_201_CREATED)

    except Exception as e:
        import traceback
        print(traceback.format_exc())

        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_repeat_duration(request):
    data = request.data
    serializers = RepeatDurationSerializer(data = data)

    if serializers.is_valid():
        serializers.save()
        return Response(
            {
                'message':'RepeatDuration Created Successfully',
                'data':serializers.data
            },
            status=status.HTTP_201_CREATED
        )
    return Response(
        {'message':serializers.errors},
        status=status.HTTP_400_BAD_REQUEST
    )

@api_view(['GET'])
def get_repeat_duration(request):
    repeat_duration=RepeatDuration.objects.all().order_by('-id')
    serializers=RepeatDurationSerializer(repeat_duration, many=True)
    return Response(
        {'data':serializers.data},
        status=status.HTTP_200_OK
    )

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def check_vendor_fields(request):
    field = request.data.get('field')
    value = request.data.get('value')
    vendor_id = request.data.get('vendor_id')

    allowed_fields = ['email', 'mobile', 'gst_number', 'pan_number']

    if field not in allowed_fields:
        return Response(
            {'error':'Invalid fields'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    vendor = Vendor.objects.all()

    if vendor_id:
        vendor = vendor.exclude(id = vendor_id)

    value = value.strip().upper()

    lookup = f'{field}__iexact'    
    exists = vendor.filter(**{lookup: value}).exists()

    return Response({
        'field':field,
        'exists':exists
    })

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_single_recurring_bill(request, id):
    try:
        single_recurring_bill = RecurringBills.objects.get(id=id)
    except RecurringBills.DoesNotExist:
        return Response(
            {'error':'Recurring Bill with id ${id} not found'},
            status=status.HTTP_200_OK
        )
    
    serializers = RecurringBillsSerializer(single_recurring_bill)
    return Response(
        {'data': serializers.data},
        status=status.HTTP_200_OK
    )
    
@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_recurring_bill(request, id):
    try:
        recurring_bill = RecurringBills.objects.get(id=id)
        recurring_bill.delete()
        return Response(
            {'message':'Selected Recurring Bill deleted Successfully'},
            status=status.HTTP_200_OK
        )
    except RecurringBills.DoesNotExist:
        return Response(
            {'error':'Selected Recurring Bill not found'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_recurring_bill_comments(request,id):
    try:
        recubill_comments = RecurringBillsComment.objects.filter(recurring_bills = id)
        serializers = RecurringBillsCommentSerializer(recubill_comments, many=True)
        return Response(
            {'data':serializers.data},
            status=status.HTTP_200_OK
        )
    except Exception as e:
        return Response(
            {'error':str(e)},
            status=status.HTTP_400_BAD_REQUEST
        )
    
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_recurring_bill_comments(request,id):
    try:
        comment = request.data.get('comment')
        recurring_bills = request.data.get('recurring_bills')

        if not comment:
            return Response(
                {'error':'Comment is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        comments = RecurringBillsComment.objects.create(
            recurring_bills_id=recurring_bills,
            comment=comment,
            user=request.user
        )

        return Response(
            {'sucess':'Comment added successfully'},
            status=status.HTTP_201_CREATED
        )
    
    except Exception as e:
        print('Error:', str(e))
        return Response(
            {'error': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
    
@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_recurring_bill_comments(request,id):
    try:
        recubill_comments = RecurringBillsComment.objects.get(id=id)
        recubill_comments.delete()
        return Response(
            {'message':'Comment with id ${id} is deleted successfully'},
            status=status.HTTP_200_OK
        )
    except RecurringBillsComment.DoesNotExist:
        return Response(
            {'error':'Comment with id ${id} not  found'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_recurring_bill_history(request,id):
    try:
        recurBill = RecurringBills.objects.get(id=id)
        action = request.data.get('action','Edited')

        history = RecurringBillsHistory.objects.create(
            recurring_bills=recurBill,
            action=action,
            user = request.user
        )

        return Response(
            {'message':'History created successfully'},
            status=status.HTTP_201_CREATED
        )
    except RecurringBills.DoesNotExist:
        return Response(
            {'error':'Recurring Bills History not found'},
            status=status.HTTP_404_NOT_FOUND
        )
    
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_recurring_bill_history(requset,id):
    try:
        recubill_history = RecurringBillsHistory.objects.filter(recurring_bills_id = id)
        serializers = RecurringBillsHistorySerializer(recubill_history, many=True)
        return Response(
            {'data':serializers.data},
            status=status.HTTP_200_OK
        )
    
    except Exception as e:
        return Response(
            {'error':str(e)},
            status=status.HTTP_400_BAD_REQUEST
        )
    
import json

@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def update_recurring_bill(request, id):
    try:
        rec_bill = RecurringBills.objects.get(id=id)
        print('RecurringBills found:', rec_bill.id)
    except RecurringBills.DoesNotExist:
        return Response(
            {'error': 'RecurringBills not found'},
            status=status.HTTP_400_BAD_REQUEST
        )

    # ✅ Copy request data safely
    data = request.data.dict()

    items = request.data.get('items')

    print("RAW ITEMS:", items)
    print("RAW TYPE:", type(items))

    if isinstance(items, list):
            items = items[0]

    if isinstance(items, str):
        try:
            data['items'] = json.loads(items)
        except:
            return Response({'error': 'Invalid items format'}, status=400)

    print("FINAL ITEMS:", data['items'])
    print("FINAL TYPE:", type(data['items']))

    # =========================
    # ✅ SERIALIZER
    # =========================
    serializer = RecurringBillsSerializer(rec_bill, data=data, partial=True)

    if serializer.is_valid():
        serializer.save(user=request.user)   # ❌ removed updated_by (not in model)
        return Response(
            {'data': serializer.data},
            status=status.HTTP_200_OK
        )

    print("Serializer errors:", serializer.errors)
    return Response(
        {'error': serializer.errors},
        status=status.HTTP_400_BAD_REQUEST
    )

@api_view(['GET'])
def get_all_purchase_order(request):
    purchase_order = PurchaseOrder.objects.all()
    serializers = PurchaseOrderSerializer(purchase_order, many=True)
    return Response(
        {'data':serializers.data},
        status=status.HTTP_200_OK
    )

@api_view(['GET'])
def get_all_company_upi(request):
    try:
        user = request.user
        upi_transaction = []

        # ---------------- GET COMPANY ----------------
        staff = Staff.objects.filter(user=user).first()

        if staff:
            company = staff.company
        else:
            company = Company.objects.filter(user=user).first()

        if not company:
            return Response(
                {'message': 'Company not found'},
                status=status.HTTP_404_NOT_FOUND
            )

        # ---------------- GET ALL USERS OF THIS COMPANY ----------------
        staff_users = Staff.objects.filter(
            company=company
        ).values_list('user_id', flat=True)

        allowed_users = list(
            set(list(staff_users) + [company.user_id])
        )

        # ---------------- PURCHASE ORDER ----------------
        purchase_orders = PurchaseOrder.objects.filter(
            company=company,
            payment_type__iexact='upi'
        )

        for po in purchase_orders:
            upi_transaction.append({
                'date': po.po_date,
                'type': 'Purchase Order',
                'id': po.id,
                'number': po.po_number,
                'party_name': f"{po.vendor.first_name} {po.vendor.last_name}".strip(),
                'amount': po.grand_total,
                'paid_amount': po.paid_amount,
                'balance_amount': po.balance_amount
            })

        # ---------------- EXPENSE ----------------
        expenses = Expense.objects.filter(
            company=company,
            payment_type__iexact='upi'
        )

        for exp in expenses:
            upi_transaction.append({
                'date': exp.expense_date,
                'type': 'Expense',
                'id': exp.id,
                'number': exp.expense_no,
                'party_name': f"{exp.vendor.first_name} {exp.vendor.last_name}".strip(),
                'amount': exp.amount,
                'paid_amount': 0,
                'balance_amount': 0
            })

        # ---------------- PURCHASE BILL ----------------
        purchase_bills = PurchaseBill.objects.filter(
            created_by_id__in=allowed_users,
            payment_mode__iexact='upi'
        )

        for pb in purchase_bills:
            upi_transaction.append({
                'date': pb.created_at,
                'type': 'Purchase Bill',
                'id': pb.id,
                'number': pb.bill_no,
                'party_name': f"{pb.vendor.first_name} {pb.vendor.last_name}".strip(),
                'amount': pb.grand_total,
                'paid_amount': pb.paid,
                'balance_amount': pb.balance
            })

        # ---------------- RECURRING BILLS ----------------
        recurring_bills = RecurringBills.objects.filter(
            company=company,
            payment_methods__iexact='upi'
        )

        for rb in recurring_bills:
            upi_transaction.append({
                'date': rb.created_at,
                'type': 'Recurring Bills',
                'id': rb.id,
                'number': rb.recurring_bill_number,
                'party_name': f"{rb.vendor.first_name} {rb.vendor.last_name}".strip(),
                'amount': rb.grand_total,
                'paid_amount': rb.adv_paid,
                'balance_amount': rb.balance
            })

        # ---------------- DEBIT NOTE ----------------
        debit_notes = DebitNote.objects.filter(
            company=company,
            payment_method__iexact='upi'
        )

        for dn in debit_notes:
            upi_transaction.append({
                'date': dn.debitnote_date,
                'type': 'Debit Note',
                'id': dn.id,
                'number': dn.debitnote_number,
                'party_name': f"{dn.vendor.first_name} {dn.vendor.last_name}".strip(),
                'amount': dn.grand_total,
                'paid_amount': dn.paid_amount,
                'balance_amount': dn.balance_amount
            })

        # ---------------- SALE ORDER ----------------
        sale_orders = SaleOrder.objects.filter(
            company=company,
            payment_method__iexact='upi'
        )

        for so in sale_orders:
            upi_transaction.append({
                'date': so.created_at,
                'type': 'Sale Order',
                'id': so.id,
                'number': so.sale_order_number,
                'party_name': f"{so.customer.first_name} {so.customer.last_name}".strip(),
                'amount': so.grand_total,
                'paid_amount': so.paid_amount,
                'balance_amount': so.balance_amount
            })

        # ---------------- INVOICE ----------------
        invoices = Invoice.objects.filter(
            company=company,
            payment_methods__iexact='upi'
        )

        for inv in invoices:
            upi_transaction.append({
                'date': inv.created_at,
                'type': 'Invoice',
                'id': inv.id,
                'number': inv.invoice_number,
                'party_name': f"{inv.customer.first_name} {inv.customer.last_name}".strip(),
                'amount': inv.grand_total,
                'paid_amount': inv.adv_paid,
                'balance_amount': inv.balance
            })

        # ---------------- RECURRING INVOICE ----------------
        recurring_invoices = RecurringInvoice.objects.filter(
            company=company,
            payment_method__iexact='upi'
        )

        for ri in recurring_invoices:
            upi_transaction.append({
                'date': ri.date,
                'type': 'Recurring Invoice',
                'id': ri.id,
                'number': ri.recurring_no,
                'party_name': f"{ri.customer.first_name} {ri.customer.last_name}".strip(),
                'amount': ri.grand_total,
                'paid_amount': ri.paid_amount,
                'balance_amount': ri.balance_amount
            })

        # ---------------- CREDIT NOTE ----------------
        credit_notes = CreditNote.objects.filter(
            company=company,
            payment_method__iexact='upi'
        )

        for cn in credit_notes:
            upi_transaction.append({
                'date': cn.created_at,
                'type': 'Credit Note',
                'id': cn.id,
                'number': cn.credit_note_number,
                'party_name': f"{cn.customer.first_name} {cn.customer.last_name}".strip(),
                'amount': cn.grand_total,
                'paid_amount': cn.paid_amount,
                'balance_amount': cn.balance_amount
            })

        # ---------------- RETAINER INVOICE ----------------
        retainer_invoices = RetainerInvoice.objects.filter(
            company=company,
            payment_type__iexact='upi'
        )

        for rinv in retainer_invoices:
            upi_transaction.append({
                'date': rinv.invoice_date,
                'type': 'Retainer Invoice',
                'id': rinv.id,
                'number': rinv.invoice_number,
                'party_name': f"{rinv.customer.first_name} {rinv.customer.last_name}".strip(),
                'amount': rinv.grand_total,
                'paid_amount': rinv.paid_amount,
                'balance_amount': rinv.balance_amount
            })

        # ---------------- EMPLOYEE LOAN ----------------
        employee_loans = EmployeeLoan.objects.filter(
            created_by_id__in=allowed_users,
            payment_mode__iexact='upi'
        )

        for el in employee_loans:
            upi_transaction.append({
                'date': el.created_at,
                'type': 'Employee Loan',
                'id': el.id,
                'number': '',
                'party_name': f"{el.employee.first_name} {el.employee.last_name}".strip(),
                'amount': el.loan_amount,
                'paid_amount': 0,
                'balance_amount': 0
            })

        return Response({
            'message': 'UPI transactions fetched successfully',
            'data': upi_transaction
        }, status=status.HTTP_200_OK)

    except Exception as e:
        return Response({
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
            
from django.db.models import Q
import traceback

@api_view(['GET'])
def get_payment_made(request):
    try:
        user = request.user

        staff = Staff.objects.filter(user=user).first()
        if staff:
            company = staff.company
        else:
            company = Company.objects.filter(user=user).first()

        payment_made = PaymentMade.objects.filter(company=company)

        serializer = PaymentMadeSerializer(payment_made, many=True)
        print('serializer', serializer.data)

        return Response({'data': serializer.data})

    except Exception as e:
        print("FULL ERROR BELOW:")
        print(traceback.format_exc())   # 🔥 THIS IS IMPORTANT

        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
@api_view(['GET'])
def get_debit_note(request):
    user = request.user

    staff = Staff.objects.filter(user=user).first()
    if staff:
        company = staff.company
        payment_made = DebitNote.objects.filter(
            Q(company = company)
        )
    else:
        company = Company.objects.filter(user=user).first()
        payment_made = DebitNote.objects.filter(
            Q(user=user) | Q(user__staff__company = company)
        )

    serializers = DebitNoteSerializer(payment_made, many=True)
    return Response(
        {'data':serializers.data},
        status=status.HTTP_200_OK
    )

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def share_email(request):
    emails = request.POST.getlist('emails')
    subject = request.POST.get('subject','Document')
    description = request.POST.get('description','')
    file = request.FILES.get('file')

    if not emails:
        return Response(
            {'error':'No Emails provided'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    email_list = [e.strip() for e in emails if e.strip()]

    email = EmailMessage(
        subject = subject,
        body = description,
        from_email = 'your_email@gmail.com',
        to = email_list
    )

    if file:
        email.attach(file.name, file.read(), file.content_type)

    try:
        email.send()
        return Response(
            {'success':'Email Sent!'},
            status=status.HTTP_200_OK
        )
    except Exception as e:
        return Response(
            {'error':str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

@api_view(['GET'])
def get_purchase_order(request):
    user = request.user
    print('User:', user)

    staff = Staff.objects.filter(user=user).first()
    if staff:
        company = staff.company
        print('company', company)
    else:
        company = Company.objects.filter(user=user).first()
        print('Owner Company:', company)
    
    payment_made = PurchaseOrder.objects.filter(company=company)

    serializers = PurchaseOrdersSerializer(payment_made, many=True)
    return Response(
        {'data':serializers.data},
        status=status.HTTP_200_OK
    )

@api_view(['GET'])
def get_all_payment_made(request):
    payment_made = PaymentMade.objects.all()
    serializers = PaymentMadeSerializer(payment_made, many=True)
    return Response(
        {'data':serializers.data},
        status=status.HTTP_200_OK
    )

@api_view(['GET'])
def get_payment_made_transaction(request):
    try:
        user=request.user

        staff = Staff.objects.filter(user=user).first()
        if staff:
            company=staff.company
        else:
            company = Company.objects.filter(user=user).first()

        if not company:
            return Response(
                {'message':'Company not found'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        staff_users = Staff.objects.filter(company=company).values_list('user_id',flat=True)
        user_ids=list(staff_users)
        if company.user:
            user_ids.append(company.user.id)

        qs = PaymentMadeTransaction.objects.select_related('payment_made').filter(payment_made__user_id__in=user_ids)

        serializer = PaymentMadeTransactionSerializer(qs, many=True)

        return Response(
            {'data':serializer.data},
            status=status.HTTP_200_OK
        )
    
    except Exception as e:
        return Response(
            {'message':str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

@api_view(['GET'])
def get_all_vendors(request):
    try:
        vendors = Vendor.objects.all()
        serializers = VendorSerializer(vendors, many=True)
        return Response(
            {'data':serializers.data},
            status=status.HTTP_200_OK
        )
    except Exception as e:
        import traceback
        traceback.print_exc()

        return Response(
            {'error':str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_company_customers(request):
    try:
        user = request.user

        staff = Staff.objects.filter(user=user).first()

        if staff:
            company = staff.company
        else:
            company = Company.objects.filter(user=user).first()

        if not company:
            return Response(
                {'message': 'Company not found'},
                status=status.HTTP_400_BAD_REQUEST
            )

        customers = Customer.objects.filter(
            company=company
        ).select_related(
            'user',
            'company',
            'payment_term'
        )

        data = []

        for customer in customers:
            data.append({
                'id': customer.id,
                'salutation': customer.salutation,
                'first_name': customer.first_name,
                'last_name': customer.last_name,
                'company_name': customer.company_name,
                'location': customer.location,
                'place_of_supply': customer.place_of_supply,
                'gst_type': customer.gst_type,
                'gst_number': customer.gst_number,
                'pan_number': customer.pan_number,
                'opening_balance': customer.opening_balance,
                'balance_type': customer.balance_type,
                'credit_limit': customer.credit_limit,
                'balance': customer.balance,
                'payment_term': customer.payment_term_id,
                'email': customer.email,
                'mobile': customer.mobile,
                'website': customer.website,

                'billing_street': customer.billing_street,
                'billing_city': customer.billing_city,
                'billing_state': customer.billing_state,
                'billing_pincode': customer.billing_pincode,
                'billing_country': customer.billing_country,

                'shipping_street': customer.shipping_street,
                'shipping_city': customer.shipping_city,
                'shipping_state': customer.shipping_state,
                'shipping_pincode': customer.shipping_pincode,
                'shipping_country': customer.shipping_country,

                'status': customer.status,
                'created_at': customer.created_at,
                'updated_at': customer.updated_at,
            })

        return Response(
            {
                'message': 'Customers fetched successfully',
                'company_id': company.id,
                'customers': data
            },
            status=status.HTTP_200_OK
        )

    except Exception as e:
        return Response(
            {'message': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
    
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_all_invoices(request):
    try:
        user = request.user

        # Check whether logged-in user is Staff
        staff = Staff.objects.filter(user=user).first()

        if staff:
            company = staff.company
        else:
            company = Company.objects.filter(user=user).first()

        if not company:
            return Response(
                {'message': 'Company not found'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Get all staff users belonging to this company
        staff_user_ids = Staff.objects.filter(
            company=company
        ).values_list('user_id', flat=True)

        user_ids = list(staff_user_ids)

        # Add company user
        if company.user:
            user_ids.append(company.user.id)

        # Get invoices created by company user + all staff
        invoice_lists = Invoice.objects.filter(
            company=company,
            user_id__in=user_ids
        )

        serializers = InvoiceSerializer(
            invoice_lists,
            many=True
        )

        return Response(
            {'data': serializers.data},
            status=status.HTTP_200_OK
        )

    except Exception as e:
        return Response(
            {'message': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_all_recurring_invoice(request):
    try:
        user = request.user

        # Check if logged-in user is Staff
        staff = Staff.objects.filter(user=user).first()

        if staff:
            company = staff.company
        else:
            company = Company.objects.filter(user=user).first()

        if not company:
            return Response(
                {'message': 'Company not found'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Get all recurring invoices belonging to this company
        recurring_invoice_lists = RecurringInvoice.objects.filter(
            company=company
        )

        serializer = RecurringInvoiceSerializer(
            recurring_invoice_lists,
            many=True
        )

        return Response(
            {'data': serializer.data},
            status=status.HTTP_200_OK
        )

    except Exception as e:
        return Response(
            {'message': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )