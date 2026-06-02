package com.nhom7.skincare.nhom7dto;

import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Data
public class Nhom7OrderRequestDTO {
    private Long userId;
    private BigDecimal totalAmount;
    private String orderStatus;
    private String shippingAddress;
    private String paymentMethod;

    private String paymentStatus;
    private String paymentNote;

    private Long voucherId;
    private List<Nhom7OrderDetailRequestDTO> orderDetails;
}