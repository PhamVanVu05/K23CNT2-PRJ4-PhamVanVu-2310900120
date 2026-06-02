package com.nhom7.skincare.nhom7service.impl;

import com.nhom7.skincare.nhom7dto.Nhom7OrderDetailRequestDTO;
import com.nhom7.skincare.nhom7dto.Nhom7OrderRequestDTO;
import com.nhom7.skincare.nhom7entity.*;
import com.nhom7.skincare.nhom7exception.Nhom7ResourceNotFoundException;
import com.nhom7.skincare.nhom7repository.*;
import com.nhom7.skincare.nhom7service.Nhom7OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class Nhom7OrderServiceImpl implements Nhom7OrderService {

    @Autowired
    private Nhom7OrderRepository nhom7OrderRepository;
    @Autowired
    private Nhom7OrderDetailRepository nhom7OrderDetailRepository;
    @Autowired
    private Nhom7UserRepository nhom7UserRepository;
    @Autowired
    private Nhom7ProductRepository nhom7ProductRepository;
    @Autowired
    private Nhom7VoucherRepository nhom7VoucherRepository;

    @Override
    public List<Nhom7Order> getAllOrders() { return nhom7OrderRepository.findAll(); }

    @Override
    public Optional<Nhom7Order> getOrderById(Long id) { return nhom7OrderRepository.findById(id); }

    @Override
    public List<Nhom7Order> getOrdersByUserId(Long userId) { return nhom7OrderRepository.findByUserId(userId); }

    @Override
    public List<Nhom7Order> getOrdersByStatus(String status) { return nhom7OrderRepository.findByOrderStatus(status); }

    @Override
    public Nhom7Order createOrder(Nhom7Order order) { return nhom7OrderRepository.save(order); }

    @Override
    public Nhom7Order updateOrder(Long id, Nhom7Order order) {
        Nhom7Order existingOrder = nhom7OrderRepository.findById(id)
                .orElseThrow(() -> new Nhom7ResourceNotFoundException("Order not found with id: " + id));

        existingOrder.setVoucher(order.getVoucher());
        existingOrder.setOrderDate(order.getOrderDate());
        existingOrder.setTotalAmount(order.getTotalAmount());
        existingOrder.setOrderStatus(order.getOrderStatus());
        existingOrder.setShippingAddress(order.getShippingAddress());
        existingOrder.setPaymentMethod(order.getPaymentMethod());
        existingOrder.setPaymentStatus(order.getPaymentStatus());
        existingOrder.setPaymentNote(order.getPaymentNote());

        return nhom7OrderRepository.save(existingOrder);
    }

    @Override
    public void deleteOrder(Long id) { nhom7OrderRepository.deleteById(id); }

    // ====== LOGIC CHECKOUT MỚI ======
    @Override
    @Transactional // Đảm bảo nếu lỗi thì rollback, không bị lưu đơn ảo
    public Nhom7Order checkout(Nhom7OrderRequestDTO dto) {
        // 1. Tìm User từ ID
        Nhom7User user = nhom7UserRepository.findById(dto.getUserId())
                .orElseThrow(() -> new RuntimeException("Không tìm thấy User"));

        // 2. Tìm Voucher (nếu có)
        Nhom7Voucher voucher = null;
        if (dto.getVoucherId() != null) {
            voucher = nhom7VoucherRepository.findById(dto.getVoucherId()).orElse(null);
        }

        // 3. Tạo Đơn hàng mới (Nhom7Order)
        Nhom7Order order = new Nhom7Order();
        order.setUser(user);
        order.setVoucher(voucher);
        order.setOrderDate(LocalDateTime.now());
        order.setTotalAmount(dto.getTotalAmount());
        order.setOrderStatus("PENDING");
        order.setShippingAddress(dto.getShippingAddress());
        order.setPaymentMethod(dto.getPaymentMethod());
        order.setPaymentStatus(dto.getPaymentStatus());
        order.setPaymentMethod(dto.getPaymentMethod());

        if (dto.getPaymentStatus() != null) {
            order.setPaymentStatus(dto.getPaymentStatus());
        } else {
            order.setPaymentStatus("UNPAID");
        }

        order.setPaymentNote(dto.getPaymentNote());

        // Lưu đơn hàng vào DB để lấy ID
        Nhom7Order savedOrder = nhom7OrderRepository.save(order);

        // 4. Lưu từng món hàng vào chi tiết đơn (Nhom7OrderDetail)
        if (dto.getOrderDetails() != null) {
            for (Nhom7OrderDetailRequestDTO item : dto.getOrderDetails()) {
                Nhom7Product product = nhom7ProductRepository.findById(item.getProductId())
                        .orElseThrow(() -> new RuntimeException("Không tìm thấy sản phẩm"));

                Nhom7OrderDetail detail = new Nhom7OrderDetail();
                detail.setOrder(savedOrder);
                detail.setProduct(product);
                detail.setQuantity(item.getQuantity());
                detail.setPrice(item.getPrice());

                nhom7OrderDetailRepository.save(detail);
            }
        }
        return savedOrder;
    }
}